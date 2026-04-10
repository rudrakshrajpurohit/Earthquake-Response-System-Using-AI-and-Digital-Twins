// src/components/HistoryCard.jsx
import { motion } from "framer-motion";
import { Clock, ChevronRight, MessageSquare, Cpu } from "lucide-react";
import { Link } from "react-router-dom";
import { formatDate, truncate, timeAgo } from "../utils/formatDate";

/**
 * Props:
 *  item: { id, input_data, output_data, timestamp }
 *  index: number (for staggered animation)
 */
export default function HistoryCard({ item, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, type: "spring", stiffness: 280, damping: 26 }}
      className="card hover:shadow-md dark:hover:shadow-slate-800 transition-shadow duration-200 group"
    >
      <div className="p-5">
        {/* Top row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center shrink-0">
              <MessageSquare size={14} className="text-primary-600 dark:text-primary-400" />
            </div>
            <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Input</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
            <Clock size={12} />
            <time title={formatDate(item.timestamp)}>{timeAgo(item.timestamp)}</time>
          </div>
        </div>

        {/* Input snippet */}
        <p className="text-sm text-slate-700 dark:text-slate-300 mb-3 leading-relaxed">
          {truncate(item.input_data, 180)}
        </p>

        {/* Divider */}
        <div className="flex items-center gap-2 mb-3">
          <div className="h-px flex-1 bg-slate-100 dark:bg-slate-700/60" />
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-50 dark:bg-primary-900/30">
            <Cpu size={11} className="text-primary-500" />
            <span className="text-[10px] font-semibold text-primary-600 dark:text-primary-400 uppercase">AI Output</span>
          </div>
          <div className="h-px flex-1 bg-slate-100 dark:bg-slate-700/60" />
        </div>

        {/* Output snippet */}
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-mono text-[13px] bg-slate-50 dark:bg-slate-800/40 rounded-lg px-3 py-2 border border-slate-100 dark:border-slate-700/40">
          {truncate(item.output_data, 160)}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/40">
          <span className="text-[11px] text-slate-400 dark:text-slate-600">{formatDate(item.timestamp)}</span>
          <Link
            to={`/history/${item.id}`}
            className="flex items-center gap-1 text-xs font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition group-hover:underline"
          >
            View full <ChevronRight size={13} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
