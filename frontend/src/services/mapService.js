// src/services/mapService.js
//
// ─── MAP ABSTRACTION LAYER ─────────────────────────────────────────────────
// This is the ONLY place map-provider config lives.
// To switch from OpenStreetMap → Mapbox or Google Maps:
//   1. Change TILE_URL and ATTRIBUTION below
//   2. Swap the import in MapComponent.jsx (react-leaflet → react-map-gl etc.)
//   3. Nothing else needs to change.
// ────────────────────────────────────────────────────────────────────────────

// ── Provider config ───────────────────────────────────────────
export const MAP_CONFIG = {
  // OpenStreetMap (free, no API key)
  tileUrl: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',

  // Default center: global view
  defaultCenter: [20, 0],
  defaultZoom: 2,
  minZoom: 2,
  maxZoom: 18,
  
  // City View Centers
  cities: {
    chennai: { center: [13.0827, 80.2707], zoom: 14 }
  }
};

// ── Risk classification ────────────────────────────────────────
// Returns risk level and display metadata for a given magnitude.
export function getRiskLevel(magnitude) {
  if (magnitude > 6.0) return { level: "high",   label: "High Risk",    color: "#dc2626", fillColor: "#ef4444" };
  if (magnitude >= 4.0) return { level: "medium", label: "Moderate Risk",color: "#d97706", fillColor: "#f59e0b" };
  return                       { level: "safe",   label: "Low Risk",     color: "#059669", fillColor: "#10b981" };
}

// ── Marker radius (pixels scaled by magnitude) ────────────────
export function getMarkerRadius(magnitude) {
  return Math.max(6, magnitude * 4);
}

// ── Circle marker options (for Leaflet CircleMarker) ─────────
export function getCircleMarkerOptions(magnitude) {
  const risk = getRiskLevel(magnitude);
  const radius = getMarkerRadius(magnitude);
  return {
    radius,
    fillColor: risk.fillColor,
    color: risk.color,
    weight: 2,
    opacity: 0.9,
    fillOpacity: 0.55,
  };
}

// ── Popup HTML ─────────────────────────────────────────────────
export function buildPopupContent(quake) {
  const risk = getRiskLevel(quake.magnitude);
  return `
    <div style="font-family:Inter,sans-serif;min-width:180px">
      <div style="font-weight:700;font-size:14px;margin-bottom:4px">${quake.location}</div>
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">
        <span style="background:${risk.color};color:#fff;border-radius:99px;padding:2px 8px;font-size:11px;font-weight:600">
          M ${quake.magnitude.toFixed(1)}
        </span>
        <span style="font-size:11px;color:${risk.color};font-weight:600">${risk.label}</span>
      </div>
      <div style="font-size:12px;color:#64748b">Depth: ${quake.depth ?? "—"} km</div>
      <div style="font-size:11px;color:#94a3b8;margin-top:2px">${new Date(quake.timestamp).toLocaleString()}</div>
    </div>
  `;
}

// ── AI Prediction Popup HTML ───────────────────────────────────
// Used when "Show Prediction" mode is active — shows AI risk score.
export function buildAIPredictionPopup(quake) {
  const { riskScore, riskClass } = quake;
  if (!riskClass) return buildPopupContent(quake);
  return `
    <div style="font-family:Inter,sans-serif;min-width:200px">
      <div style="font-weight:700;font-size:13px;margin-bottom:6px">${quake.location ?? "Unknown"}</div>
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px">
        <span style="background:${riskClass.color};color:#fff;border-radius:99px;padding:2px 8px;font-size:11px;font-weight:600">
          ${riskClass.icon} ${riskClass.label}
        </span>
      </div>
      <table style="width:100%;font-size:11px;border-collapse:collapse">
        <tr>
          <td style="color:#94a3b8;padding:2px 0">📊 Magnitude</td>
          <td style="color:#e2e8f0;font-weight:600;text-align:right">${quake.magnitude?.toFixed(1) ?? "—"}</td>
        </tr>
        <tr>
          <td style="color:#94a3b8;padding:2px 0">🌍 Depth</td>
          <td style="color:#e2e8f0;font-weight:600;text-align:right">${quake.depth != null ? quake.depth + " km" : "—"}</td>
        </tr>
        <tr>
          <td style="color:#94a3b8;padding:2px 0">🤖 AI Risk Score</td>
          <td style="color:${riskClass.color};font-weight:700;text-align:right">${riskScore}</td>
        </tr>
        <tr>
          <td style="color:#94a3b8;padding:2px 0">⚠️ Risk Level</td>
          <td style="color:${riskClass.color};font-weight:700;text-align:right">${riskClass.label}</td>
        </tr>
      </table>
      <div style="font-size:10px;color:#475569;margin-top:6px;border-top:1px solid #1e293b;padding-top:4px">
        Impact zone radius: ${Math.round(quake.magnitude * 20)} km
      </div>
    </div>
  `;
}

// Mock data removed as we use real-time USGS data.

// ── City Mock Data (Buildings geojson + Hospitals) ────────────
export const CHENNAI_BUILDINGS = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [80.2697, 13.0817], [80.2717, 13.0817], [80.2717, 13.0837], [80.2697, 13.0837], [80.2697, 13.0817]
          ]
        ]
      },
      properties: { name: "Central Station Complex" }
    },
    {
      type: "Feature",
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [80.274, 13.078], [80.276, 13.078], [80.276, 13.080], [80.274, 13.080], [80.274, 13.078]
          ]
        ]
      },
      properties: { name: "Government General Hospital Wing A" }
    }
  ]
};

export const CHENNAI_ROADS = [
  // Anna Salai (Mount Road)
  [[13.0827, 80.2707], [13.0610, 80.2600], [13.0234, 80.2312], [13.0034, 80.2078]],
  // GST Road
  [[13.0034, 80.2078], [12.9815, 80.1980], [12.9249, 80.1200]],
  // OMR
  [[13.0012, 80.2565], [12.9800, 80.2500], [12.9500, 80.2400], [12.9000, 80.2300]],
  // 100 Feet Road (Jawaharlal Nehru Road)
  [[13.0850, 80.2101], [13.0450, 80.2050], [13.0234, 80.2012], [13.0012, 80.2000]],
  // ECR (East Coast Road)
  [[12.9815, 80.2600], [12.9500, 80.2600], [12.9000, 80.2550]],
  // Poonamallee High Road starts Central towards West
  [[13.0827, 80.2707], [13.0830, 80.2400], [13.0850, 80.2101], [13.0800, 80.1500]],
  // Arcot Road
  [[13.0500, 80.2300], [13.0450, 80.2000], [13.0400, 80.1700]],
  // Velachery Main Road
  [[13.0234, 80.2312], [13.0000, 80.2200], [12.9815, 80.2180]],
  // Inner Ring Road connects Anna Nagar to Velachery
  [[13.0850, 80.2101], [13.0600, 80.2100], [13.0200, 80.2150], [12.9815, 80.2180]],
];

export const CHENNAI_HOSPITALS = [
  { id: "h1", name: "Rajiv Gandhi GH", lat: 13.0803, lng: 80.2762 },
  { id: "h2", name: "Apollo Main Hosp", lat: 13.0610, lng: 80.2486 },
];

// ── Evacuation Shelters (Chennai) ──────────────────────────────
export const CHENNAI_SHELTERS = [
  { id: "s1", name: "Chennai Central Relief Shelter",  lat: 13.0827, lng: 80.2752, capacity: 2000, icon: "🏠" },
  { id: "s2", name: "Adyar Flood Relief Camp",         lat: 13.0012, lng: 80.2565, capacity: 1500, icon: "⛺" },
  { id: "s3", name: "Velachery Community Center",      lat: 12.9815, lng: 80.2180, capacity: 1200, icon: "🏛️" },
  { id: "s4", name: "Anna Nagar Civil Shelter",        lat: 13.0850, lng: 80.2101, capacity: 1800, icon: "🏢" },
  { id: "s5", name: "Tambaram Emergency Hub",          lat: 12.9249, lng: 80.1000, capacity: 1000, icon: "🏕️" },
];

/**
 * Haversine distance (km) between two lat/lng points.
 */
export function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Returns the nearest shelter from CHENNAI_SHELTERS to (lat, lng).
 */
export function findNearestShelter(lat, lng) {
  let nearest = null;
  let minDist = Infinity;
  for (const shelter of CHENNAI_SHELTERS) {
    const dist = haversineDistance(lat, lng, shelter.lat, shelter.lng);
    if (dist < minDist) { minDist = dist; nearest = shelter; }
  }
  return { shelter: nearest, distanceKm: minDist };
}
