// src/components/ResultPanel.jsx
// Replaces ResultCard.jsx — shows AI earthquake impact prediction.

import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Copy, Download, Clock, Shield, Map, ListChecks } from "lucide-react";
import { useState } from "react";
import { formatDate } from "../utils/formatDate";
import { getRiskLevel } from "../services/mapService";

/**
 * Props:
 *   result: { id, input_data, output_data, timestamp, parameters? }
 */
export default function ResultPanel({ result }) {
  const [copied, setCopied] = useState(false);
  if (!result) return null;

  // Try to infer risk from parameters if available
  const mag = result.parameters?.magnitude;
  const risk = mag != null ? getRiskLevel(mag) : null;

  const riskHeaderStyles = {
    high:   "from-red-900/40 to-red-800/10 border-red-500/30",
    medium: "from-amber-900/40 to-amber-800/10 border-amber-500/30",
    safe:   "from-emerald-900/40 to-emerald-800/10 border-emerald-500/30",
  };
  const riskIconStyles = {
    high:   { bg: "bg-red-500/20",     icon: <AlertTriangle size={14} className="text-red-400" /> },
    medium: { bg: "bg-amber-500/20",   icon: <AlertTriangle size={14} className="text-amber-400" /> },
    safe:   { bg: "bg-emerald-500/20", icon: <CheckCircle2  size={14} className="text-emerald-400" /> },
  };
  const headerStyle = risk ? riskHeaderStyles[risk.level] : "from-primary-900/30 to-primary-800/10 border-primary-500/30";
  const iconStyle   = risk ? riskIconStyles[risk.level]   : riskIconStyles.safe;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result.output_data);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob(
      [`EARTHQUAKE IMPACT PREDICTION\n\nINPUT:\n${result.input_data}\n\nAI ASSESSMENT:\n${result.output_data}`],
      { type: "text/plain" }
    );
    const url = URL.createObjectURL(blob);
    const a   = document.createElement("a");
    a.href     = url;
    a.download = `eq_prediction_${result.id || "output"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="rounded-xl border border-er-700 overflow-hidden bg-er-850"
    >
      {/* Header */}
      <div className={`flex items-center justify-between px-5 py-3.5 border-b bg-gradient-to-r ${headerStyle} border-b`}>
        <div className="flex items-center gap-2.5">
          <div className={`w-6 h-6 rounded-full ${iconStyle.bg} flex items-center justify-center`}>
            {iconStyle.icon}
          </div>
          <span className="text-sm font-semibold text-white">Impact Assessment</span>
          {risk && (
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ml-1 ${
              risk.level === "high"   ? "bg-red-500/20 text-red-300" :
              risk.level === "medium" ? "bg-amber-500/20 text-amber-300" :
                                        "bg-emerald-500/20 text-emerald-300"
            }`}>
              {risk.label}
            </span>
          )}
          {result.timestamp && (
            <span className="flex items-center gap-1 text-xs text-slate-500 ml-2">
              <Clock size={11} />
              {formatDate(result.timestamp)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopy}
            id="copy-prediction-btn"
            className={`btn btn-sm gap-1.5 rounded-lg text-xs ${
              copied ? "bg-emerald-500/20 text-emerald-300" : "bg-er-700 text-slate-300 hover:bg-er-600"
            }`}
          >
            <Copy size={12} />
            {copied ? "Copied!" : "Copy"}
          </button>
          <button onClick={handleDownload} id="download-prediction-btn" className="btn btn-sm gap-1.5 rounded-lg text-xs bg-er-700 text-slate-300 hover:bg-er-600">
            <Download size={12} /> Save
          </button>
        </div>
      </div>

      {/* Meta — what was analyzed */}
      <div className="px-5 py-3 border-b border-er-700 bg-er-900/50">
        <div className="flex flex-wrap gap-3 text-xs text-slate-400">
          {result.parameters?.location  && <span className="flex items-center gap-1"><Map size={11} /> {result.parameters.location}</span>}
          {result.parameters?.magnitude && <span className="flex items-center gap-1"><AlertTriangle size={11} /> M {parseFloat(result.parameters.magnitude).toFixed(1)}</span>}
          {result.parameters?.depth     && <span className="flex items-center gap-1"><Shield size={11} /> {result.parameters.depth} km depth</span>}
        </div>
      </div>

      {/* AI output */}
      <div className="px-5 py-4">
        <div className="flex items-center gap-1.5 mb-2">
          <ListChecks size={13} className="text-primary-400" />
          <p className="text-xs font-bold text-primary-400 uppercase tracking-wide">AI Analysis &amp; Recommendations</p>
        </div>
        <div className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed font-mono bg-er-900 rounded-xl p-4 border border-er-700 max-h-72 overflow-y-auto">
          {result.output_data}
        </div>
      </div>
    </motion.div>
  );
}
