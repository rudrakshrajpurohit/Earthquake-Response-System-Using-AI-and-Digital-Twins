// src/components/ResultCard.jsx
import { motion } from "framer-motion";
import { CheckCircle2, Copy, Download, Clock } from "lucide-react";
import { useState } from "react";
import { formatDate } from "../utils/formatDate";

/**
 * Props:
 *  result: { id, input_data, output_data, timestamp }
 */
export default function ResultCard({ result }) {
  const [copied, setCopied] = useState(false);

  if (!result) return null;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result.output_data);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob(
      [`INPUT:\n${result.input_data}\n\nAI ANALYSIS:\n${result.output_data}`],
      { type: "text/plain" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai_result_${result.id || "output"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="card overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-700/60 bg-gradient-to-r from-primary-50 to-violet-50 dark:from-primary-900/20 dark:to-violet-900/20">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
            <CheckCircle2 size={14} className="text-white" />
          </div>
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">AI Result</span>
          {result.timestamp && (
            <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500 ml-2">
              <Clock size={11} />
              {formatDate(result.timestamp)}
            </span>
          )}
        </div>
        {/* Actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopy}
            id="copy-result-btn"
            className={`btn btn-sm gap-1.5 rounded-lg transition-all ${
              copied
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                : "btn-secondary"
            }`}
          >
            <Copy size={13} />
            <span className="hidden sm:inline">{copied ? "Copied!" : "Copy"}</span>
          </button>
          <button
            onClick={handleDownload}
            id="download-result-btn"
            className="btn-secondary btn-sm rounded-lg"
          >
            <Download size={13} />
            <span className="hidden sm:inline">Save</span>
          </button>
        </div>
      </div>

      {/* Input echo */}
      <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-700/60 bg-slate-50 dark:bg-slate-800/40">
        <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">Your input</p>
        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3">{result.input_data}</p>
      </div>

      {/* AI output */}
      <div className="px-5 py-4">
        <p className="text-xs font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wide mb-2">Analysis</p>
        <div className="text-sm text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed font-mono bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-100 dark:border-slate-700/50 max-h-80 overflow-y-auto">
          {result.output_data}
        </div>
      </div>
    </motion.div>
  );
}
