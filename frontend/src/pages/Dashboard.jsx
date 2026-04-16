// src/pages/Dashboard.jsx
// Earthquake Monitoring & Response Dashboard
// Layout: top stat bar → left sidebar (alerts + list + prediction) → right map

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, AlertTriangle, Globe, Zap,
  RefreshCw, RotateCcw, ChevronRight, Brain, EyeOff,
  Navigation, Shield, XCircle, MapPin,
} from "lucide-react";
import { Link } from "react-router-dom";

import { predictEarthquake, getEarthquakeHistory, simulateDisaster } from "../services/api";
import { getRiskLevel, MAP_CONFIG, findNearestShelter, haversineDistance } from "../services/mapService";
import { enrichWithAI, detectHotspots } from "../services/aiPredictionService";
import { findPath } from "../algorithms/astar";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../hooks/useToast";

import MapComponent    from "../components/MapComponent";
import AlertCard       from "../components/AlertCard";
import EarthquakeList  from "../components/EarthquakeList";
import PredictionForm  from "../components/PredictionForm";
import ResultPanel     from "../components/ResultPanel";
import ToastContainer  from "../components/ToastContainer";
import { AIThinkingLoader } from "../components/Loader";

export default function Dashboard() {
  const { user } = useAuth();
  const { toasts, showToast, dismissToast } = useToast();

  // Earthquake feed (real-time from USGS)
  const [earthquakes,   setEarthquakes]   = useState([]);
  const [dismissedIds,  setDismissedIds]  = useState([]);
  const [selected,      setSelected]      = useState(null);

  // Fetch real-time earthquake data from USGS
  useEffect(() => {
    let isMounted = true;
    
    const fetchEarthquakes = async () => {
      try {
        const res = await fetch("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson");
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const data = await res.json();
        
        if (!isMounted) return;
        
        const mappedData = (data.features || []).map((feature) => ({
          id: feature.id,
          location: feature.properties.place,
          latitude: feature.geometry.coordinates[1],
          longitude: feature.geometry.coordinates[0],
          magnitude: feature.properties.mag,
          depth: feature.geometry.coordinates[2],
          timestamp: new Date(feature.properties.time).toISOString(),
        }));
        
        setEarthquakes(mappedData);
      } catch (error) {
        console.error("Error fetching USGS earthquake data:", error);
      }
    };

    fetchEarthquakes(); // Initial fetch
    
    // Auto refresh every 60 seconds
    const intervalId = setInterval(fetchEarthquakes, 60000);
    
    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  // Prediction panel state
  const [predicting,  setPredicting]  = useState(false);
  const [predResult,  setPredResult]  = useState(null);
  const [predError,   setPredError]   = useState("");
  const [activePanel, setActivePanel] = useState("map"); // "map" | "predict"
  
  // City mapping mode state
  const [mapMode, setMapMode] = useState("global"); // "global" | "city"
  const [simulationImpact, setSimulationImpact] = useState(null);

  // AI Prediction overlay state
  const [showPrediction, setShowPrediction] = useState(false);

  // Evacuation pathfinding state
  const [evacuationActive, setEvacuationActive] = useState(false);
  const [userPin, setUserPin] = useState(null);
  const [targetShelter, setTargetShelter] = useState(null);
  const [routePath, setRoutePath] = useState(null);
  const [routeState, setRouteState] = useState("idle"); // "idle", "calculating", "found", "error"

  const handleFindRoute = useCallback(async (pin) => {
    const activePin = pin || userPin;
    if (!activePin) return;
    
    setRouteState("calculating");
    
    // 1. Identify nearest shelter
    const { shelter } = findNearestShelter(activePin.lat, activePin.lng);
    if (!shelter) {
      setRouteState("error");
      showToast("No shelters found in area.", "error");
      return;
    }
    setTargetShelter(shelter);

    try {
      // 2. Clear old path and call A* logic
      setRoutePath(null);
      // We pass a 500ms delay to properly show the calculating state visually
      const path = await findPath(activePin, shelter, { gridSize: 0.0005, delayMs: 400 });
      
      if (path && path.length > 0) {
        setRoutePath(path);
        setRouteState("found");
        showToast(`Route found to ${shelter.name}`, "success");
      } else {
        setRouteState("error");
        showToast("Could not find a valid path.", "error");
      }
    } catch (err) {
      console.error(err);
      setRouteState("error");
      showToast("Routing error occurred.", "error");
    }
  }, [userPin, showToast]);

  const handleMapClick = useCallback((latlng) => {
    // Drop the pin
    setUserPin(latlng);
    setTargetShelter(null);
    setRoutePath(null);
    setRouteState("idle");
    // Trigger route generation immediately after dropping the pin
    handleFindRoute(latlng);
  }, [handleFindRoute]);

  const handleClearEvacuation = useCallback(() => {
    setEvacuationActive(false);
    setUserPin(null);
    setTargetShelter(null);
    setRoutePath(null);
    setRouteState("idle");
  }, []);

  // AI-enriched earthquake list (memo so it only recomputes when earthquakes change)
  const aiEarthquakes = useMemo(() => earthquakes.map(enrichWithAI), [earthquakes]);

  // Hotspot clusters (only computed when needed for prediction view)
  const hotspots = useMemo(() => showPrediction ? detectHotspots(earthquakes) : [], [earthquakes, showPrediction]);

  // Derived: critical alerts (M>=6) not dismissed
  const criticalAlerts = earthquakes.filter(
    (q) => q.magnitude >= 6.0 && !dismissedIds.includes(q.id)
  );

  // Stats
  const stats = [
    {
      label: "Events (24h)",
      value: earthquakes.length,
      icon: Globe,
      color: "text-primary-400",
      bg: "bg-primary-500/10",
    },
    {
      label: "Critical Alerts",
      value: criticalAlerts.length,
      icon: AlertTriangle,
      color: "text-red-400",
      bg: "bg-red-500/10",
    },
    {
      label: "Highest Magnitude",
      value: earthquakes.length ? `M ${Math.max(...earthquakes.map((q) => q.magnitude)).toFixed(1)}` : "—",
      icon: Activity,
      color: "text-amber-400",
      bg: "bg-amber-500/10",
    },
    {
      label: "Avg. Depth",
      value: earthquakes.length
        ? `${Math.round(earthquakes.reduce((a, q) => a + (q.depth || 0), 0) / earthquakes.length)} km`
        : "—",
      icon: Zap,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
  ];

  // ── Prediction handler ────────────────────────────────────────
  const handlePredict = useCallback(async (inputText, params) => {
    setPredicting(true);
    setPredError("");
    setPredResult(null);
    setSimulationImpact(null);
    try {
      if (mapMode === "city") {
        // Run city level digital twin simulation using mock location (Chennai)
        const lat = MAP_CONFIG.cities.chennai.center[0];
        const lng = MAP_CONFIG.cities.chennai.center[1];
        const data = await simulateDisaster(lat, lng, params.magnitude, params.depth);
        
        // Convert to format ResultPanel understands
        const formattedResult = {
          id: Date.now().toString(),
          timestamp: new Date().toISOString(),
          parameters: {
            ...params,
            location: "Chennai City Simulation",
          },
          output_data: `RISK LEVEL: ${data.risk_level.toUpperCase()}\nAFFECTED RADIUS: ${data.affected_radius}km\n\nSUGGESTED ACTIONS:\n\n` + 
                       data.suggested_actions.map(a => `• ${a}`).join("\n")
        };
        setPredResult(formattedResult);
        
        // Set impact radius for the map
        setSimulationImpact({
          lat, lng,
          radius: data.affected_radius,
          level: data.risk_level,
          color: data.risk_level === 'high' ? '#ef4444' : data.risk_level === 'medium' ? '#f59e0b' : '#10b981'
        });
        
        showToast("City impact simulation complete!", "success");
      } else {
        // Run standard global AI prediction
        const data = await predictEarthquake(inputText, params);
        setPredResult({ ...data, parameters: params });
        showToast("Impact assessment complete!", "success");
      }
    } catch (err) {
      const msg = err.response?.data?.detail || "Prediction failed. Is the backend running?";
      setPredError(msg);
      showToast(msg, "error");
    } finally {
      setPredicting(false);
    }
  }, [mapMode, showToast]);
  
  // Clear simulation when switching modes
  const handleMapModeToggle = (mode) => {
    setMapMode(mode);
    setSimulationImpact(null);
    setPredResult(null);
  };

  const handleDismissAlert = (id) => setDismissedIds((d) => [...d, id]);

  return (
    <div className="h-screen flex flex-col bg-er-bg dark:bg-er-bg overflow-hidden pt-16">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* ── Stat bar ─────────────────────────────────────────── */}
      <div className="shrink-0 px-4 py-2.5 border-b border-er-700 bg-er-900/80 backdrop-blur">
        <div className="max-w-full flex items-center gap-4 overflow-x-auto">
          {stats.map((s) => (
            <div key={s.label} className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl ${s.bg} shrink-0`}>
              <s.icon size={15} className={s.color} />
              <div>
                <p className={`text-sm font-bold font-mono ${s.color}`}>{s.value}</p>
                <p className="text-[10px] text-slate-500 leading-none">{s.label}</p>
              </div>
            </div>
          ))}
          <div className="ml-auto flex items-center gap-2 shrink-0">
            {/* Mode Toggle */}
            <div className="flex bg-er-800 rounded-lg p-0.5 border border-er-700">
              <button
                onClick={() => handleMapModeToggle("global")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  mapMode === "global" ? "bg-primary-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Global
              </button>
              <button
                onClick={() => handleMapModeToggle("city")}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                  mapMode === "city" ? "bg-primary-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                City Mode
              </button>
            </div>
            
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-emerald-400 font-medium">Live Feed Active</span>
            </div>

            {/* AI Prediction Toggle */}
            <button
              id="btn-toggle-prediction"
              onClick={() => setShowPrediction((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                showPrediction
                  ? "bg-violet-500/20 text-violet-300 border-violet-500/50 shadow-[0_0_12px_#7c3aed40]"
                  : "bg-er-800 text-slate-400 border-er-700 hover:text-slate-200"
              }`}
            >
              {showPrediction ? <EyeOff size={13} /> : <Brain size={13} />}
              {showPrediction ? "Hide Prediction" : "Show Prediction"}
            </button>
            <Link to="/history" className="btn-secondary btn-sm text-xs">
              <ChevronRight size={13} /> History
            </Link>
          </div>
        </div>
      </div>

      {/* ── Main 2-column layout ──────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">

        {/* Left sidebar */}
        <aside className="w-72 xl:w-80 shrink-0 flex flex-col border-r border-er-700 bg-er-900/60 backdrop-blur overflow-hidden">

          {/* Panel toggle */}
          <div className="shrink-0 flex border-b border-er-700">
            {[
              { key: "map",     label: "Earthquakes", icon: Globe },
              { key: "predict", label: "Predict+Evacuate",  icon: Zap },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActivePanel(key)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-all ${
                  activePanel === key
                    ? "bg-primary-600/20 text-primary-300 border-b-2 border-primary-500"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                <Icon size={13} /> {label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activePanel === "map" ? (
              <motion.div
                key="monitor"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col p-3 gap-3 overflow-hidden"
              >
                {/* Critical alerts */}
                {criticalAlerts.length > 0 && (
                  <div className="shrink-0">
                    <AlertCard alerts={criticalAlerts} onDismiss={handleDismissAlert} />
                  </div>
                )}

                {/* Earthquake list */}
                <div className="flex-1 overflow-hidden">
                  <EarthquakeList
                    earthquakes={aiEarthquakes}
                    selected={selected}
                    onSelect={(q) => setSelected(prev => prev?.id === q.id ? null : q)}
                  />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="predict"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col p-3 overflow-y-auto gap-4"
              >
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Impact Prediction
                </p>
                <PredictionForm onSubmit={handlePredict} loading={predicting} />

                {/* ─── Evacuation Pathfinding Section ─── */}
                <div className="border-t border-er-700 pt-4">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                    <Shield size={11} className="text-emerald-400" /> Evacuation Routing
                  </p>

                  {/* Toggle button */}
                  <motion.button
                    id="btn-toggle-evacuation"
                    onClick={() => {
                      const next = !evacuationActive;
                      setEvacuationActive(next);
                      if (!next) {
                        setUserPin(null);
                        setTargetShelter(null);
                        setRoutePath(null);
                        setRouteState("idle");
                      }
                    }}
                    className={`w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold transition-all border ${
                      evacuationActive
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-[0_0_14px_#10b98140]"
                        : "bg-er-800 text-slate-400 border-er-700 hover:text-emerald-300 hover:border-emerald-700"
                    }`}
                    whileTap={{ scale: 0.97 }}
                  >
                    <Navigation size={14} />
                    {evacuationActive ? "🟢 Evacuation Mode Active" : "Enable Evacuation Mode"}
                  </motion.button>

                  <AnimatePresence>
                    {evacuationActive && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="mt-3 flex flex-col gap-3"
                      >
                        {/* Hint text if no pin placed */}
                        {!userPin && (
                          <div className="px-3 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300">
                            <div className="flex items-start gap-2">
                              <MapPin size={13} className="shrink-0 mt-0.5" />
                              <span>
                                <strong>Click anywhere on the map</strong> to instantly drop a pin and find the nearest route.
                              </span>
                            </div>
                          </div>
                        )}
                        
                        {/* We removed the explicit "Find Evacuation Route" button to allow auto-routing directly on map click! */}
                        {routeState === "calculating" && (
                          <div className="px-3 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 font-bold flex items-center justify-center gap-2">
                             <div className="w-4 h-4 rounded-full border-2 border-emerald-300/30 border-t-emerald-300 animate-spin" />
                             Calculating Path...
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Route result card */}
                  <AnimatePresence>
                    {targetShelter && routeState === "found" && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="mt-3 rounded-xl bg-er-850 border border-emerald-500/30 overflow-hidden"
                      >
                        {/* Header */}
                        <div className="flex items-center justify-between px-3 py-2 bg-emerald-500/15 border-b border-emerald-500/20">
                          <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                            <Navigation size={12} /> Safe Route Established
                          </span>
                          <button
                            id="btn-clear-route"
                            onClick={handleClearEvacuation}
                            className="text-slate-500 hover:text-red-400 transition text-xs flex items-center gap-1"
                          >
                            <XCircle size={12} /> Clear
                          </button>
                        </div>

                        {/* Route details */}
                        <div className="p-3 space-y-2.5">
                          {/* Shelter name */}
                          <div className="flex items-start gap-2">
                            <span className="text-base leading-none mt-0.5">{targetShelter.icon}</span>
                            <div>
                              <div className="text-xs font-bold text-white">{targetShelter.name}</div>
                              <div className="text-[10px] text-slate-500">Nearest designated shelter</div>
                            </div>
                          </div>

                          {/* Stats row */}
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-er-800/80 rounded-lg p-2 text-center">
                              <div className="text-base font-bold font-mono text-emerald-400">
                                {haversineDistance(userPin.lat, userPin.lng, targetShelter.lat, targetShelter.lng).toFixed(2)} km
                              </div>
                              <div className="text-[10px] text-slate-500">Straight Distance</div>
                            </div>
                            <div className="bg-er-800/80 rounded-lg p-2 text-center">
                              <div className="text-base font-bold font-mono text-sky-400">
                                {routePath ? routePath.length : 0} 
                              </div>
                              <div className="text-[10px] text-slate-500">A* Path Nodes</div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Shelter legend */}
                  <div className="mt-3 text-[10px] text-slate-600">
                    <span className="inline-block w-3 h-3 rounded-full bg-emerald-500 mr-1.5 align-middle" />
                    5 shelters active in Chennai
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>

        {/* Right: Map + optional prediction result overlay */}
        <div className="flex-1 relative z-0 bg-[#0f172a] overflow-hidden">

          {/* The map always renders */}
          <MapComponent
            earthquakes={aiEarthquakes}
            height="100%"
            mapMode={mapMode}
            simulationImpact={simulationImpact}
            showPrediction={showPrediction}
            hotspots={hotspots}
            evacuationActive={evacuationActive}
            userPin={userPin}
            targetShelter={targetShelter}
            routePath={routePath}
            routeState={routeState}
            onMapClick={handleMapClick}
            onSelect={(q) => {
              setSelected(q);
              const risk = getRiskLevel(q.magnitude);
              if (risk.level === "high") showToast(`⚠ Critical: M${q.magnitude} — ${q.location}`, "error");
            }}
          />

          {/* AI Prediction Legend — appears bottom-left when prediction mode is on */}
          <AnimatePresence>
            {showPrediction && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="absolute bottom-4 left-4 z-[1000]"
              >
                <div className="rounded-xl bg-er-850/95 backdrop-blur-xl border border-er-700 shadow-xl px-4 py-3 text-xs">
                  <div className="flex items-center gap-1.5 mb-2.5 font-bold text-violet-300">
                    <Brain size={12} /> AI Prediction Mode
                  </div>
                  <div className="space-y-1.5">
                    {[
                      { color: "#ef4444", label: "High Risk (score > 4)" },
                      { color: "#f59e0b", label: "Moderate Risk (2–4)" },
                      { color: "#10b981", label: "Low Risk (score < 2)" },
                    ].map(({ color, label }) => (
                      <div key={label} className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ background: color }} />
                        <span className="text-slate-300">{label}</span>
                      </div>
                    ))}
                    <div className="flex items-center gap-2 pt-1.5 mt-1.5 border-t border-er-700">
                      <span className="w-3 h-1 shrink-0 border border-dashed border-slate-400 rounded" />
                      <span className="text-slate-400">Dashed = Impact Zone / Hotspot</span>
                    </div>
                    {hotspots.length > 0 && (
                      <div className="text-slate-500 pt-1">
                        🔥 {hotspots.length} hotspot{hotspots.length > 1 ? "s" : ""} detected
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Prediction result overlay panel */}
          <AnimatePresence>
            {(predicting || predResult || predError) && (
              <motion.div
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                className="absolute top-4 right-4 w-96 max-h-[calc(100%-2rem)] overflow-y-auto"
              >
                <div className="rounded-xl bg-er-850/95 backdrop-blur-xl border border-er-700 shadow-2xl">
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-er-700">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                      AI Assessment
                    </span>
                    <button
                      onClick={() => { setPredResult(null); setPredError(""); }}
                      className="text-slate-500 hover:text-white transition text-xs flex items-center gap-1"
                    >
                      <RotateCcw size={12} /> Clear
                    </button>
                  </div>
                  <div className="p-4">
                    {predicting && <AIThinkingLoader />}
                    {predError && !predicting && (
                      <div className="text-center py-4">
                        <AlertTriangle size={28} className="text-red-400 mx-auto mb-2" />
                        <p className="text-sm text-red-400">{predError}</p>
                      </div>
                    )}
                    {predResult && !predicting && <ResultPanel result={predResult} />}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Selected earthquake details bubble */}
          <AnimatePresence>
            {selected && !predResult && !predicting && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="absolute bottom-4 left-1/2 -translate-x-1/2"
              >
                <div className="flex items-center gap-3 px-4 py-2.5 rounded-full bg-er-850/95 border border-er-700 shadow-xl backdrop-blur text-sm">
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    getRiskLevel(selected.magnitude).level === "high"   ? "bg-red-400" :
                    getRiskLevel(selected.magnitude).level === "medium" ? "bg-amber-400" : "bg-emerald-400"
                  } animate-pulse`} />
                  <span className="text-white font-semibold">{selected.location}</span>
                  <span className="text-slate-400">·</span>
                  <span className="font-mono text-xs font-bold text-slate-200">M {selected.magnitude.toFixed(1)}</span>
                  <button
                    onClick={() => { setActivePanel("predict"); }}
                    className="ml-2 px-2.5 py-1 rounded-full bg-primary-600 text-white text-xs font-semibold hover:bg-primary-500 transition"
                  >
                    Predict Impact →
                  </button>
                  <button onClick={() => setSelected(null)} className="text-slate-500 hover:text-white transition text-xs">✕</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
