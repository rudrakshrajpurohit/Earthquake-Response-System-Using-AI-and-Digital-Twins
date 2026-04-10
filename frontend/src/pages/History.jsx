// src/pages/History.jsx
// Earthquake prediction history — refactored with EarthquakeCard

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getEarthquakeHistory } from "../services/api";
import EarthquakeCard from "../components/EarthquakeCard";
import { ResultSkeleton } from "../components/Loader";
import { History as HistoryIcon, RefreshCw, Search, Inbox } from "lucide-react";

export default function History() {
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  const [query,   setQuery]   = useState("");

  const fetchHistory = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getEarthquakeHistory();
      setItems(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load history. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHistory(); }, []);

  const filtered = items.filter(
    (it) =>
      it.input_data?.toLowerCase().includes(query.toLowerCase()) ||
      it.output_data?.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-er-bg pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-violet flex items-center justify-center">
                <HistoryIcon size={16} className="text-white" />
              </div>
              <h1 className="section-title">Prediction History</h1>
            </div>
            <p className="section-sub">Past earthquake impact predictions, newest first</p>
          </div>
          <button
            onClick={fetchHistory}
            disabled={loading}
            className="btn-secondary btn-sm self-start sm:self-auto"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Search */}
        {items.length > 0 && (
          <div className="relative mb-6 max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search location, magnitude, output…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              id="history-search"
              className="input-field pl-10"
            />
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-xl border border-er-700 bg-er-800 p-5">
                <ResultSkeleton />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-red-400 font-semibold mb-2">{error}</p>
            <button onClick={fetchHistory} className="btn-secondary btn-sm mt-3">
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-er-800 border border-er-700 flex items-center justify-center mb-4">
              <Inbox size={28} className="text-slate-500" />
            </div>
            <p className="font-semibold text-slate-300">
              {query ? "No results match your search" : "No predictions yet"}
            </p>
            <p className="text-sm text-slate-500 mt-1 max-w-xs">
              {query
                ? "Try different keywords"
                : "Run your first earthquake impact prediction from the dashboard."}
            </p>
          </motion.div>
        ) : (
          <>
            <p className="text-xs text-slate-500 mb-4 font-medium">
              Showing {filtered.length} of {items.length} {items.length === 1 ? "record" : "records"}
              {query && ` matching "${query}"`}
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((item, i) => (
                <EarthquakeCard key={item.id} item={item} index={i} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
