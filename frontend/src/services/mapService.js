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
  if (magnitude >= 6.0) return { level: "high",   label: "High Risk",    color: "#dc2626", fillColor: "#ef4444" };
  if (magnitude >= 4.0) return { level: "medium", label: "Medium Risk",  color: "#d97706", fillColor: "#f59e0b" };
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

// ── Sample / mock data ────────────────────────────────────────
// Used when the backend hasn't returned real data yet.
export const MOCK_EARTHQUAKES = [
  { id: "1", location: "Türkiye",       latitude: 37.8,  longitude: 37.2,  magnitude: 7.8, depth: 18,  timestamp: new Date(Date.now() - 3600000 * 2).toISOString() },
  { id: "2", location: "Japan (Honshu)",latitude: 36.0,  longitude: 141.0, magnitude: 5.4, depth: 40,  timestamp: new Date(Date.now() - 3600000 * 5).toISOString() },
  { id: "3", location: "Indonesia",     latitude: -6.2,  longitude: 107.0, magnitude: 6.1, depth: 55,  timestamp: new Date(Date.now() - 3600000 * 8).toISOString() },
  { id: "4", location: "Chile",         latitude: -30.2, longitude: -71.5, magnitude: 4.9, depth: 30,  timestamp: new Date(Date.now() - 3600000 * 12).toISOString() },
  { id: "5", location: "Nepal",         latitude: 28.1,  longitude: 84.6,  magnitude: 5.9, depth: 10,  timestamp: new Date(Date.now() - 3600000 * 18).toISOString() },
  { id: "6", location: "California, US",latitude: 36.7,  longitude: -121.4,magnitude: 3.8, depth: 8,   timestamp: new Date(Date.now() - 3600000 * 24).toISOString() },
  { id: "7", location: "Iran",          latitude: 32.5,  longitude: 49.0,  magnitude: 6.3, depth: 22,  timestamp: new Date(Date.now() - 3600000 * 30).toISOString() },
  { id: "8", location: "Mexico",        latitude: 17.5,  longitude: -101.0,magnitude: 5.2, depth: 35,  timestamp: new Date(Date.now() - 3600000 * 36).toISOString() },
];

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

export const CHENNAI_HOSPITALS = [
  { id: "h1", name: "Rajiv Gandhi GH", lat: 13.0803, lng: 80.2762 },
  { id: "h2", name: "Apollo Main Hosp", lat: 13.0610, lng: 80.2486 },
];
