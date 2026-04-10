// src/components/EarthquakeList.jsx
// Sidebar list of recent earthquake events, color-coded by magnitude.

import { motion } from "framer-motion";
import { Activity, MapPin, ArrowDown } from "lucide-react";
import { getRiskLevel } from "../services/mapService";
import { timeAgo } from "../utils/formatDate";

const riskStyles = {
  high:   "border-red-500/40    bg-red-500/10    text-red-400",
  medium: "border-amber-500/40  bg-amber-500/10  text-amber-400",
  safe:   "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
};

const magBadgeStyles = {
  high:   "bg-red-500/20 text-red-300",
  medium: "bg-amber-500/20 text-amber-300",
  safe:   "bg-emerald-500/20 text-emerald-300",
};

/**
 * Props:
 *   earthquakes: earthquake[]
 *   selected:    earthquake | null
 *   onSelect:    (quake) => void
 */
export default function EarthquakeList({ earthquakes = [], selected, onSelect }) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 mb-3">
        <Activity size={15} className="text-primary-400" />
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
          Recent Activity
        </h3>
        <span className="ml-auto text-xs text-slate-500">{earthquakes.length} events</span>
      </div>

      <div className="space-y-2 overflow-y-auto flex-1 pr-1">
        {earthquakes.map((quake, i) => {
          const risk = getRiskLevel(quake.magnitude);
          const isSelected = selected?.id === quake.id;

          return (
            <motion.button
              key={quake.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => onSelect?.(quake)}
              className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all duration-150 ${
                isSelected
                  ? "border-primary-500/60 bg-primary-500/10 ring-1 ring-primary-500/30"
                  : `${riskStyles[risk.level]} hover:brightness-110`
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${magBadgeStyles[risk.level]}`}>
                      M {quake.magnitude.toFixed(1)}
                    </span>
                    <span className="text-[10px] text-slate-500 ml-auto">{timeAgo(quake.timestamp)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin size={10} className="text-slate-500 shrink-0" />
                    <p className="text-xs font-medium text-slate-200 truncate">{quake.location}</p>
                  </div>
                  {quake.depth && (
                    <div className="flex items-center gap-1 mt-0.5">
                      <ArrowDown size={10} className="text-slate-600" />
                      <p className="text-[10px] text-slate-500">{quake.depth} km depth</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.button>
          );
        })}

        {earthquakes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Activity size={24} className="text-slate-600 mb-2" />
            <p className="text-xs text-slate-500">No earthquake data available</p>
          </div>
        )}
      </div>
    </div>
  );
}
