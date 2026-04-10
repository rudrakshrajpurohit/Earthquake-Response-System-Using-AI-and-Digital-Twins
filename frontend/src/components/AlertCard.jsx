// src/components/AlertCard.jsx
// Pulsing banner for critical earthquake alerts (M >= 6.0)

import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, X, Radio } from "lucide-react";
import { getRiskLevel } from "../services/mapService";
import { timeAgo } from "../utils/formatDate";

/**
 * Props:
 *   alerts: Array<earthquake> — only high-risk events
 *   onDismiss: (id) => void
 */
export default function AlertCard({ alerts = [], onDismiss }) {
  if (!alerts.length) return null;

  return (
    <div className="space-y-2">
      <AnimatePresence>
        {alerts.map((quake) => {
          const risk = getRiskLevel(quake.magnitude);
          return (
            <motion.div
              key={quake.id}
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              className="relative flex items-start gap-3 px-4 py-3 rounded-xl border bg-risk-high-dark border-risk-high/40 animate-alert-pulse overflow-hidden"
            >
              {/* Scan line effect */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-red-500/5 to-transparent pointer-events-none"
                animate={{ x: ["-100%", "200%"] }}
                transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
              />

              <div className="shrink-0 mt-0.5">
                <div className="w-7 h-7 rounded-lg bg-red-500/20 flex items-center justify-center">
                  <AlertTriangle size={16} className="text-red-400" />
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <Radio size={11} className="text-red-400 animate-pulse" />
                  <span className="text-xs font-bold text-red-400 uppercase tracking-wider">
                    Critical Alert
                  </span>
                  <span className="ml-auto text-xs text-slate-500">{timeAgo(quake.timestamp)}</span>
                </div>
                <p className="text-sm font-semibold text-white truncate">{quake.location}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 text-xs font-bold">
                    M {quake.magnitude.toFixed(1)}
                  </span>
                  {quake.depth && (
                    <span className="text-xs text-slate-500">Depth: {quake.depth} km</span>
                  )}
                </div>
              </div>

              {onDismiss && (
                <button
                  onClick={() => onDismiss(quake.id)}
                  className="shrink-0 text-slate-500 hover:text-white transition p-1 rounded-lg hover:bg-white/10"
                >
                  <X size={14} />
                </button>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
