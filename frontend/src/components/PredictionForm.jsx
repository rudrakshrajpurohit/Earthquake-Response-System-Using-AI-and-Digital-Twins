// src/components/PredictionForm.jsx
// Replaces InputForm.jsx — earthquake-specific prediction inputs.

import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Activity, ArrowDown, Zap } from "lucide-react";

/**
 * Props:
 *   onSubmit(formattedInput: string, params: object) — called on submit
 *   loading: bool
 */
export default function PredictionForm({ onSubmit, loading }) {
  const [location,  setLocation]  = useState("");
  const [magnitude, setMagnitude] = useState(5.0);
  const [depth,     setDepth]     = useState(10);

  const magColor =
    magnitude >= 6.0 ? "text-red-400"   :
    magnitude >= 4.0 ? "text-amber-400" :
                       "text-emerald-400";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!location.trim() || loading) return;

    // Build natural-language input for the AI backend
    const inputText =
      `Earthquake event: Location: ${location}, ` +
      `Magnitude: ${magnitude.toFixed(1)}, ` +
      `Depth: ${depth} km. ` +
      `Assess damage level, affected risk zones, and suggest emergency response actions.`;

    onSubmit(inputText, { location, magnitude, depth });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">

      {/* Location */}
      <div>
        <label className="input-label flex items-center gap-1.5">
          <MapPin size={13} className="text-primary-400" /> Location / Region
        </label>
        <input
          id="eq-location"
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. Istanbul, Turkey"
          disabled={loading}
          className="input-field"
        />
      </div>

      {/* Magnitude slider */}
      <div>
        <label className="input-label flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Activity size={13} className="text-primary-400" /> Magnitude (Richter)
          </span>
          <span className={`font-bold text-base font-mono ${magColor}`}>
            {magnitude.toFixed(1)}
          </span>
        </label>
        <div className="relative">
          <input
            id="eq-magnitude"
            type="range"
            min={0} max={10} step={0.1}
            value={magnitude}
            onChange={(e) => setMagnitude(parseFloat(e.target.value))}
            disabled={loading}
            className="w-full h-2 rounded-full appearance-none cursor-pointer bg-er-800"
            style={{
              background: `linear-gradient(to right, ${
                magnitude >= 6 ? "#dc2626" : magnitude >= 4 ? "#d97706" : "#059669"
              } 0%, ${
                magnitude >= 6 ? "#dc2626" : magnitude >= 4 ? "#d97706" : "#059669"
              } ${magnitude * 10}%, #1d2a47 ${magnitude * 10}%)`,
            }}
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-1 px-0.5">
            <span>0 Minor</span><span>4 Moderate</span><span>6 Strong</span><span>8+ Major</span>
          </div>
        </div>
        {/* Risk badge */}
        <div className="mt-1.5">
          {magnitude >= 6.0 && <span className="badge bg-red-500/20 text-red-300">⚠ High Risk Event</span>}
          {magnitude >= 4.0 && magnitude < 6.0 && <span className="badge bg-amber-500/20 text-amber-300">⚡ Moderate Risk</span>}
          {magnitude < 4.0 && <span className="badge bg-emerald-500/20 text-emerald-300">✓ Low Risk</span>}
        </div>
      </div>

      {/* Depth */}
      <div>
        <label className="input-label flex items-center gap-1.5">
          <ArrowDown size={13} className="text-primary-400" /> Depth (km)
        </label>
        <input
          id="eq-depth"
          type="number"
          min={1} max={700}
          value={depth}
          onChange={(e) => setDepth(parseInt(e.target.value) || 1)}
          disabled={loading}
          className="input-field font-mono"
          placeholder="10"
        />
        <p className="text-[11px] text-slate-500 mt-1">Shallow (&lt;70 km) causes more surface damage</p>
      </div>

      {/* Submit */}
      <motion.button
        type="submit"
        disabled={!location.trim() || loading}
        id="predict-btn"
        className="btn-primary btn-md w-full group"
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
      >
        {loading ? (
          <>
            <motion.div
              className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
            />
            Predicting…
          </>
        ) : (
          <>
            <Zap size={16} className="group-hover:scale-110 transition-transform" />
            Run Impact Prediction
          </>
        )}
      </motion.button>
    </form>
  );
}
