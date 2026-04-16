// src/components/EvacuationLayer.jsx
//
// ─── EVACUATION PATHFINDING LAYER ────────────────────────────────────────────
// Renders shelter markers on the map, the user's selected pin, and the
// calculated evacuation route polyline.
// Also intercepts map clicks to let the user place their pin.
//
// Props:
//   active          — boolean, enable click-to-place pin mode
//   userPin         — { lat, lng } or null
//   targetShelter   — { id, name, lat, lng } or null
//   routePath       — array of [lat, lng] or null
//   routeState      — "idle" | "calculating" | "found" | "error"
//   onMapClick      — (latlng) => void
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect } from "react";
import { useMap, Marker, Popup, Tooltip, Polyline } from "react-leaflet";
import L from "leaflet";
import { CHENNAI_SHELTERS } from "../services/mapService";

// ── Custom shelter icon ────────────────────────────────────────
const shelterIcon = new L.DivIcon({
  className: "",
  html: `
    <div style="
      width:32px;height:32px;border-radius:50%;
      background:linear-gradient(135deg,#10b981,#059669);
      border:2.5px solid #fff;
      display:flex;align-items:center;justify-content:center;
      font-size:16px;box-shadow:0 2px 8px #00000055;
      cursor:pointer;
    ">🏠</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -34],
});

// Target shelter gets a glowing effect
const targetShelterIcon = new L.DivIcon({
  className: "",
  html: `
    <div style="
      width:36px;height:36px;border-radius:50%;
      background:linear-gradient(135deg,#10b981,#059669);
      border:3px solid #fff;
      display:flex;align-items:center;justify-content:center;
      font-size:18px;box-shadow:0 0 16px #10b981;
      animation:pulse 2s infinite;
      cursor:pointer;
    ">🏠</div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -38],
});

// ── Custom "user pin" icon ────────────────────────────
const clickedIcon = new L.DivIcon({
  className: "",
  html: `
    <div style="
      width:28px;height:28px;border-radius:50%;
      background:linear-gradient(135deg,#f59e0b,#ef4444);
      border:2.5px solid #fff;
      display:flex;align-items:center;justify-content:center;
      font-size:14px;box-shadow:0 2px 12px #ef444488;
      animation:pulse 1.5s infinite;
    ">📍</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -30],
});

// ── Custom "calculating/loading" pin ────────────────────────────
const calculatingIcon = new L.DivIcon({
  className: "",
  html: `
    <div style="
      width:28px;height:28px;border-radius:50%;
      background:transparent;
      border:3px dashed #ef4444;
      display:flex;align-items:center;justify-content:center;
      font-size:14px;box-shadow:0 0 10px #ef4444;
      animation:spin 1s linear infinite;
    "></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -30],
});

export function EvacuationLayer({ active, userPin, targetShelter, routePath, routeState, onMapClick }) {
  const map = useMap();

  // ── Map click handler ───────────────────────────────────────
  useEffect(() => {
    if (!active) return;
    const handleClick = (e) => {
      // Don't allow changing pin while calculating to prevent weird race conditions
      if (routeState === "calculating") return;
      onMapClick && onMapClick(e.latlng);
    };
    map.on("click", handleClick);
    return () => map.off("click", handleClick);
  }, [active, routeState, onMapClick, map]);

  return (
    <>
      {/* ── User Pin ── */}
      {userPin && (
        <Marker
          position={[userPin.lat, userPin.lng]}
          icon={routeState === "calculating" ? calculatingIcon : clickedIcon}
        >
          <Popup>
            <div style={{ fontFamily: "Inter,sans-serif", minWidth: 160 }}>
              <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>📍 You are here</div>
              <div style={{ fontSize: 11, color: "#64748b" }}>Lat: {userPin.lat.toFixed(5)}</div>
              <div style={{ fontSize: 11, color: "#64748b" }}>Lng: {userPin.lng.toFixed(5)}</div>
              <div style={{ marginTop: 6, fontSize: 11, color: routeState === "calculating" ? "#f59e0b" : "#10b981", fontWeight: 600 }}>
                {routeState === "idle" && "Ready to find route"}
                {routeState === "calculating" && "Calculating path..."}
                {routeState === "found" && `→ Routing to: ${targetShelter?.name}`}
                {routeState === "error" && "✕ No path found"}
              </div>
            </div>
          </Popup>
        </Marker>
      )}

      {/* ── Polyline Route ── */}
      {routeState === "found" && routePath && routePath.length > 0 && (
        <>
          {/* Inner solid line */}
          <Polyline 
            positions={routePath} 
            color="#ec4899" 
            weight={4} 
            opacity={0.9} 
          />
          {/* Outer dashed glow overlay */}
          <Polyline 
            positions={routePath} 
            color="#fbcfe8" 
            weight={8} 
            opacity={0.3} 
            dashArray="10 10" 
          />
        </>
      )}

      {/* ── Shelter Markers ── */}
      {CHENNAI_SHELTERS.map((shelter) => {
        const isTarget = targetShelter && targetShelter.id === shelter.id;
        return (
          <Marker
            key={shelter.id}
            position={[shelter.lat, shelter.lng]}
            icon={isTarget ? targetShelterIcon : shelterIcon}
          >
            <Tooltip permanent={false} direction="top" offset={[0, -36]} className="evacuation-tooltip">
              {shelter.icon} {shelter.name}
            </Tooltip>
            <Popup>
              <div style={{ fontFamily: "Inter,sans-serif", minWidth: 200 }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>
                  {shelter.icon} {shelter.name}
                </div>
                <div style={{
                  display: "inline-block",
                  background: "#10b981",
                  color: "#fff",
                  borderRadius: 99,
                  padding: "2px 10px",
                  fontSize: 11,
                  fontWeight: 600,
                  marginBottom: 8,
                }}>
                  🛡️ Evacuation Shelter
                </div>
                {active && !userPin && (
                  <div style={{ marginTop: 8, fontSize: 11, color: "#7c3aed", fontWeight: 600 }}>
                    💡 Click anywhere on the map to start routing
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </>
  );
}
