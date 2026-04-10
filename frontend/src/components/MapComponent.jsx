// src/components/MapComponent.jsx
//
// ─── MAP COMPONENT ────────────────────────────────────────────────────────
// Pure presentation component. Receives earthquake data as props.
// All provider-specific config comes from mapService.js — NOT from here.
// ──────────────────────────────────────────────────────────────────────────

import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import {
  MAP_CONFIG,
  getCircleMarkerOptions,
  buildPopupContent,
  getRiskLevel,
  CHENNAI_BUILDINGS,
  CHENNAI_HOSPITALS
} from "../services/mapService";

// Sub-component: re-fits the view when mapMode changes or earthquakes list changes
function MapAutoFit({ earthquakes, mapMode, simulationImpact }) {
  const map = useMap();
  useEffect(() => {
    if (simulationImpact) {
      map.setView([simulationImpact.lat, simulationImpact.lng], Math.max(map.getZoom(), 12), { animate: true });
      return;
    }
    
    if (mapMode === "city") {
      map.setView(MAP_CONFIG.cities.chennai.center, MAP_CONFIG.cities.chennai.zoom, { animate: true });
    } else {
      if (!earthquakes?.length) {
        map.setView(MAP_CONFIG.defaultCenter, MAP_CONFIG.defaultZoom, { animate: true });
        return;
      }
      const critical = earthquakes.filter((q) => q.magnitude >= 6.0);
      if (critical.length === 1) {
        map.setView([critical[0].latitude, critical[0].longitude], 6, { animate: true });
      } else {
        map.setView(MAP_CONFIG.defaultCenter, MAP_CONFIG.defaultZoom, { animate: true });
      }
    }
  }, [earthquakes, mapMode, simulationImpact, map]);
  return null;
}

import { GeoJSON, Marker, Circle } from "react-leaflet";
import L from "leaflet";

// Create custom minimal icon for hospitals
const hospitalIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

/**
 * Props:
 *   earthquakes: Array<{ id, location, latitude, longitude, magnitude, depth, timestamp }>
 *   mapMode:     "global" | "city"
 *   simulationImpact: { lat, lng, radius, color, level }
 *   height:      CSS height string, default "100%"
 *   onSelect:    (quake) => void  — called when user clicks a marker
 */
export default function MapComponent({ earthquakes = [], mapMode = "global", simulationImpact = null, height = "100%", onSelect }) {
  // Use a stable key so GeoJSON repaints if data or mode resets deeply, though here static is fine
  const geoJsonStyle = { color: "#3b82f6", weight: 1, fillColor: "#1e3a8a", fillOpacity: 0.5 };

  return (
    <div style={{ height, width: "100%" }} className="rounded-xl overflow-hidden">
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
          // Dark tile filter via CSS is applied in index.css (.leaflet-tile)
        />

        <MapAutoFit earthquakes={earthquakes} mapMode={mapMode} simulationImpact={simulationImpact} />

        {/* Global Earthquake Markers */}
        {mapMode === "global" && earthquakes.map((quake) => {
          const opts = getCircleMarkerOptions(quake.magnitude);
          return (
            <CircleMarker
              key={quake.id}
              center={[quake.latitude, quake.longitude]}
              {...opts}
              eventHandlers={{
                click: () => onSelect?.(quake),
              }}
            >
              <Popup>
                <div
                  dangerouslySetInnerHTML={{ __html: buildPopupContent(quake) }}
                />
              </Popup>
            </CircleMarker>
          );
        })}

        {/* City Mode Layers */}
        {mapMode === "city" && (
          <>
            <GeoJSON data={CHENNAI_BUILDINGS} style={geoJsonStyle} />
            {CHENNAI_HOSPITALS.map((hosp) => (
              <Marker key={hosp.id} position={[hosp.lat, hosp.lng]} icon={hospitalIcon}>
                <Popup>
                  <strong>{hosp.name}</strong><br/>Emergency Shelter
                </Popup>
              </Marker>
            ))}
          </>
        )}

        {/* Simulation Impact Radius */}
        {simulationImpact && (
          <Circle
            center={[simulationImpact.lat, simulationImpact.lng]}
            radius={simulationImpact.radius * 1000} // radius is in km, convert to meters
            pathOptions={{
              color: simulationImpact.color,
              fillColor: simulationImpact.color,
              fillOpacity: 0.3,
              weight: 2,
            }}
          >
            <Popup>
              <strong>Impact Zone</strong><br/>
              Radius: {simulationImpact.radius}km<br/>
              Risk Level: {simulationImpact.level.toUpperCase()}
            </Popup>
          </Circle>
        )}
      </MapContainer>
    </div>
  );
}
