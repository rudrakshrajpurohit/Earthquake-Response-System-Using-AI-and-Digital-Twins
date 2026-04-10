// src/components/EarthquakeCard.jsx
// Replaces HistoryCard.jsx — displays a past earthquake + prediction record.

import { motion } from "framer-motion";
import { Clock, ChevronRight, MapPin, Layers } from "lucide-react";
import { Link } from "react-router-dom";
import { formatDate, truncate, timeAgo } from "../utils/formatDate";

const riskMap = {
  high:   { border: "border-red-500/30",    bg: "bg-red-500/5",    badge: "bg-red-500/20 text-red-300",    dot: "bg-red-500" },
  medium: { border: "border-amber-500/30",  bg: "bg-amber-500/5",  badge: "bg-amber-500/20 text-amber-300",  dot: "bg-amber-500" },
  safe:   { border: "border-emerald-500/30",bg: "bg-emerald-500/5",badge: "bg-emerald-500/20 text-emerald-300",dot: "bg-emerald-400" },
};

function getRisk(inputData) {
  const m = inputData?.match(/[Mm]agnitude[:\s]+([0-9.]+)/);
  if (!m) return "safe";
  const mag = parseFloat(m[1]);
  return mag >= 6 ? "high" : mag >= 4 ? "medium" : "safe";
}

/**
 * Props:
 *   item:  { id, input_data, output_data, timestamp }
 *   index: number (stagger animation delay)
 */
export default function EarthquakeCard({ item, index = 0 }) {
  const risk = getRisk(item.input_data);
  const s    = riskMap[risk];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, type: "spring", stiffness: 280, damping: 26 }}
      className={`rounded-xl border ${s.border} ${s.bg} group hover:brightness-110 transition-all duration-200`}
    >
      <div className="p-4">
        {/* Top row */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${s.dot} animate-pulse`} />
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${s.badge}`}>
              {risk === "high" ? "HIGH RISK" : risk === "medium" ? "MODERATE" : "LOW RISK"}
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Clock size={11} />
            <time title={formatDate(item.timestamp)}>{timeAgo(item.timestamp)}</time>
          </div>
        </div>

        {/* Input summary */}
        <div className="flex items-start gap-1.5 mb-3">
          <MapPin size={12} className="text-slate-500 mt-0.5 shrink-0" />
          <p className="text-xs text-slate-300 leading-relaxed">{truncate(item.input_data, 140)}</p>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-2 mb-3">
          <div className="h-px flex-1 bg-er-700" />
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-900/40">
            <Layers size={10} className="text-primary-400" />
            <span className="text-[10px] font-semibold text-primary-400 uppercase">Prediction</span>
          </div>
          <div className="h-px flex-1 bg-er-700" />
        </div>

        {/* Output snippet */}
        <p className="text-xs text-slate-400 leading-relaxed font-mono bg-er-900/60 rounded-lg px-3 py-2 border border-er-700">
          {truncate(item.output_data, 150)}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-er-700">
          <span className="text-[11px] text-slate-600">{formatDate(item.timestamp)}</span>
          <Link
            to={`/history/${item.id}`}
            className="flex items-center gap-1 text-xs font-semibold text-primary-400 hover:text-primary-300 transition"
          >
            Full report <ChevronRight size={13} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
