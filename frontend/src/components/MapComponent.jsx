// src/components/MapComponent.jsx
//
// ─── MAP COMPONENT ────────────────────────────────────────────────────────
// Pure presentation component. Receives earthquake data as props.
// All provider-specific config comes from mapService.js — NOT from here.
// ──────────────────────────────────────────────────────────────────────────

import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap, GeoJSON, Marker, Circle } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import {
  MAP_CONFIG,
  getCircleMarkerOptions,
  buildPopupContent,
  buildAIPredictionPopup,
  CHENNAI_BUILDINGS
} from "../services/mapService";
import { EvacuationLayer } from "./EvacuationLayer";


// Sub-component: re-fits the view when mapMode changes or earthquakes list changes
function MapAutoFit({ earthquakes, mapMode, simulationImpact, showPrediction }) {
  const map = useMap();
  useEffect(() => {
    if (simulationImpact) {
      map.setView([simulationImpact.lat, simulationImpact.lng], Math.max(map.getZoom(), 11), { animate: true });
      return;
    }
    
    // In prediction mode (but not local simulation), we still want to see the whole world
    if (mapMode === "city") {
      map.setView(MAP_CONFIG.cities.chennai.center, MAP_CONFIG.cities.chennai.zoom, { animate: true });
    } else {
      if (!earthquakes?.length && !showPrediction) {
        map.setView(MAP_CONFIG.defaultCenter, MAP_CONFIG.defaultZoom, { animate: true });
        return;
      }
      // If critical events exist, optionally pan, but let's keep it steady for global
      if (!showPrediction) {
          const critical = earthquakes.filter((q) => q.magnitude >= 6.0);
          if (critical.length === 1) {
            map.setView([critical[0].latitude, critical[0].longitude], 6, { animate: true });
            return;
          }
      }
      map.setView(MAP_CONFIG.defaultCenter, MAP_CONFIG.defaultZoom, { animate: true });
    }
  }, [earthquakes, mapMode, simulationImpact, showPrediction, map]);
  return null;
}

/**
 * Props:
 *   earthquakes: Array<{ id, location, latitude, longitude, magnitude, depth, timestamp }>
 *   mapMode:     "global" | "city"
 *   simulationImpact: { lat, lng, radius, color, level }
 *   showPrediction: boolean (toggles AI hotspots on/off)
 *   hotspots: Array of cluster objects from detectHotspots
 *   height:      CSS height string, default "100%"
 *   onSelect:    (quake) => void  — called when user clicks a marker
 *
 *   // Evacuation props
 *   evacuationActive = false,
 *   userPin,
 *   targetShelter,
 *   routePath,
 *   routeState,
 *   onMapClick,
 */
export default function MapComponent({ 
  earthquakes = [], 
  mapMode = "global", 
  simulationImpact = null,
  showPrediction = false,
  hotspots = [],
  height = "100%", 
  onSelect,
  // Evacuation props
  evacuationActive = false,
  userPin,
  targetShelter,
  routePath,
  routeState,
  onMapClick,
}) {
  const geoJsonStyle = { color: "#3b82f6", weight: 1, fillColor: "#1e3a8a", fillOpacity: 0.5 };

  return (
    <div style={{ height, width: "100%" }} className="rounded-xl overflow-hidden relative">
      <MapContainer
        center={MAP_CONFIG.defaultCenter}
        zoom={MAP_CONFIG.defaultZoom}
        minZoom={MAP_CONFIG.minZoom}
        style={{ height: "100%", width: "100%", background: "#0f172a" }}
        attributionControl={true}
      >
        <TileLayer
          url={MAP_CONFIG.tileUrl}
          attribution={MAP_CONFIG.attribution}
        />

        <MapAutoFit 
          earthquakes={earthquakes} 
          mapMode={mapMode} 
          simulationImpact={simulationImpact} 
          showPrediction={showPrediction}
        />

        {/* ── GLOBAL MODE ────────────────────────────────────────── */}
        {mapMode === "global" && (
          <>
            {/* ── AI Prediction Hotspots (Clusters) ────────────── */}
            {showPrediction && hotspots.map((hs) => (
              <Circle
                key={hs.id}
                center={[hs.lat, hs.lng]}
                radius={hs.radiusMeters}
                // Allow the user to click THROUGH the circle if evacuation is active
                interactive={!evacuationActive}
                pathOptions={{
                  color: hs.riskClass.color,
                  fillColor: hs.riskClass.fillColor,
                  fillOpacity: 0.08,
                  weight: 2.5,
                  dashArray: "10 6",
                }}
              >
                <Popup>
                  <div style={{ fontFamily: "Inter,sans-serif", minWidth: 190 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>
                      🔥 Earthquake Hotspot
                    </div>
                    <table style={{ width: "100%", fontSize: 11, borderCollapse: "collapse" }}>
                      <tbody>
                        <tr>
                          <td style={{ color: "#94a3b8", padding: "2px 0" }}>Cluster Size</td>
                          <td style={{ color: "#e2e8f0", fontWeight: 600, textAlign: "right" }}>{hs.count} events</td>
                        </tr>
                        <tr>
                          <td style={{ color: "#94a3b8", padding: "2px 0" }}>Avg. Magnitude</td>
                          <td style={{ color: "#e2e8f0", fontWeight: 600, textAlign: "right" }}>M {hs.avgMag}</td>
                        </tr>
                        <tr>
                          <td style={{ color: "#94a3b8", padding: "2px 0" }}>Max Magnitude</td>
                          <td style={{ color: "#e2e8f0", fontWeight: 600, textAlign: "right" }}>M {hs.maxMag}</td>
                        </tr>
                        <tr>
                          <td style={{ color: "#94a3b8", padding: "2px 0" }}>AI Risk Score</td>
                          <td style={{ color: hs.riskClass.color, fontWeight: 700, textAlign: "right" }}>{hs.riskScore}</td>
                        </tr>
                      </tbody>
                    </table>
                    <div style={{
                      marginTop: 8,
                      padding: "4px 8px",
                      borderRadius: 99,
                      background: hs.riskClass.color,
                      color: "#fff",
                      fontSize: 11,
                      fontWeight: 600,
                      textAlign: "center",
                    }}>
                      {hs.riskClass.icon} {hs.riskClass.label} Hotspot
                    </div>
                  </div>
                </Popup>
              </Circle>
            ))}

            {/* ── Earthquake Markers ────────────────────────── */}
            {earthquakes.map((quake) => {
              const opts = getCircleMarkerOptions(quake.magnitude);
              // In prediction mode, override stroke color with AI risk color
              if (showPrediction && quake.riskClass) {
                opts.color = quake.riskClass.color;
                opts.fillColor = quake.riskClass.fillColor;
              }
              const popupHtml = showPrediction
                ? buildAIPredictionPopup(quake)
                : buildPopupContent(quake);
              return (
                <CircleMarker
                  key={quake.id}
                  center={[quake.latitude, quake.longitude]}
                  {...opts}
                  eventHandlers={{ click: () => onSelect?.(quake) }}
                  // Add pass-through so evacuation click isn't fully blocked
                  interactive={!evacuationActive}
                >
                  <Popup>
                    <div dangerouslySetInnerHTML={{ __html: popupHtml }} />
                  </Popup>
                </CircleMarker>
              );
            })}
          </>
        )}

        {/* ── CITY MODE ────────────────────────────────────────── */}
        {mapMode === "city" && (
          <>
            <GeoJSON data={CHENNAI_BUILDINGS} style={geoJsonStyle} interactive={!evacuationActive} />
          </>
        )}

        {/* ── Simulation Impact Radius (from PredictionForm) ── */}
        {simulationImpact && (
          <Circle
            center={[simulationImpact.lat, simulationImpact.lng]}
            radius={simulationImpact.radius * 1000}
            interactive={false} // Never intercept clicks
            pathOptions={{
              color: simulationImpact.color,
              fillColor: simulationImpact.color,
              fillOpacity: 0.15,
              weight: 2,
            }}
          />
        )}

        {/* ── Evacuation Layer (shelter markers + routing) ── */}
        <EvacuationLayer
          active={evacuationActive}
          userPin={userPin}
          targetShelter={targetShelter}
          routePath={routePath}
          routeState={routeState}
          onMapClick={onMapClick}
        />
      </MapContainer>
    </div>
  );
}
