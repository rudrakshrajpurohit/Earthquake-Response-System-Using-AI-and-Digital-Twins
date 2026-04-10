// src/pages/Dashboard.jsx
// Earthquake Monitoring & Response Dashboard
// Layout: top stat bar → left sidebar (alerts + list + prediction) → right map

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, AlertTriangle, Globe, Zap,
  RefreshCw, RotateCcw, ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";

import { predictEarthquake, getEarthquakeHistory, simulateDisaster } from "../services/api";
import { MOCK_EARTHQUAKES, getRiskLevel, MAP_CONFIG } from "../services/mapService";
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

  // Earthquake feed (mock + real blended)
  const [earthquakes,   setEarthquakes]   = useState(MOCK_EARTHQUAKES);
  const [dismissedIds,  setDismissedIds]  = useState([]);
  const [selected,      setSelected]      = useState(null);

  // Prediction panel state
  const [predicting,  setPredicting]  = useState(false);
  const [predResult,  setPredResult]  = useState(null);
  const [predError,   setPredError]   = useState("");
  const [activePanel, setActivePanel] = useState("map"); // "map" | "predict"
  
  // City mapping mode state
  const [mapMode, setMapMode] = useState("global"); // "global" | "city"
  const [simulationImpact, setSimulationImpact] = useState(null);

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
              { key: "map",     label: "Monitor",  icon: Globe },
              { key: "predict", label: "Predict",  icon: Zap },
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
                    earthquakes={earthquakes}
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
                className="flex-1 flex flex-col p-3 overflow-y-auto"
              >
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-3">
                  Impact Prediction
                </p>
                <PredictionForm onSubmit={handlePredict} loading={predicting} />
              </motion.div>
            )}
          </AnimatePresence>
        </aside>

        {/* Right: Map + optional prediction result overlay */}
        <div className="flex-1 relative overflow-hidden">

          {/* The map always renders */}
          <MapComponent
            earthquakes={earthquakes}
            height="100%"
            mapMode={mapMode}
            simulationImpact={simulationImpact}
            onSelect={(q) => {
              setSelected(q);
              const risk = getRiskLevel(q.magnitude);
              if (risk.level === "high") showToast(`⚠ Critical: M${q.magnitude} — ${q.location}`, "error");
            }}
          />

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
