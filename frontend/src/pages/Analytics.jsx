// src/pages/Analytics.jsx
// Earthquake trend analytics page using Recharts

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import { BarChart3, TrendingUp, Globe, RefreshCw } from "lucide-react";
import { getEarthquakeHistory } from "../services/api";
import { getRiskLevel } from "../services/mapService";
import { ResultSkeleton } from "../components/Loader";

// ── Build chart datasets from earthquake list ─────────────────
function buildCharts(earthquakes) {
  // Magnitude distribution buckets
  const magBuckets = { "0–2": 0, "2–4": 0, "4–6": 0, "6–8": 0, "8+": 0 };
  earthquakes.forEach(({ magnitude }) => {
    if (magnitude < 2)      magBuckets["0–2"]++;
    else if (magnitude < 4) magBuckets["2–4"]++;
    else if (magnitude < 6) magBuckets["4–6"]++;
    else if (magnitude < 8) magBuckets["6–8"]++;
    else                    magBuckets["8+"]++;
  });
  const magDist = Object.entries(magBuckets).map(([range, count]) => ({ range, count }));

  // Events over time (last 7 days, grouped by day)
  const days = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days[d.toLocaleDateString("en-US", { month: "short", day: "numeric" })] = 0;
  }
  earthquakes.forEach(({ timestamp }) => {
    const d = new Date(timestamp);
    const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    if (label in days) days[label]++;
  });
  const timeline = Object.entries(days).map(([date, events]) => ({ date, events }));

  // Risk breakdown for pie chart
  const riskCounts = { "High (M≥6)": 0, "Moderate (4–6)": 0, "Low (<4)": 0 };
  earthquakes.forEach(({ magnitude }) => {
    const r = getRiskLevel(magnitude);
    if (r.level === "high")   riskCounts["High (M≥6)"]++;
    else if (r.level === "medium") riskCounts["Moderate (4–6)"]++;
    else                           riskCounts["Low (<4)"]++;
  });
  const riskPie = Object.entries(riskCounts).map(([name, value]) => ({ name, value }));

  return { magDist, timeline, riskPie };
}

const PIE_COLORS = ["#dc2626", "#d97706", "#059669"];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-er-800 border border-er-700 rounded-xl px-3 py-2 text-xs shadow-xl">
      <p className="text-slate-300 font-semibold mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="font-mono">
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

export default function Analytics() {
  const [history,  setHistory]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [refreshed, setRefreshed] = useState(0);

  const [liveData, setLiveData] = useState([]);

  // Blend live + API history
  const allEvents = [...liveData, ...history];
  const { magDist, timeline, riskPie } = buildCharts(allEvents);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        // Fetch historical data from backend
        const historyData = await getEarthquakeHistory().catch(() => []);
        setHistory(historyData);

        // Fetch live USGS data
        const res = await fetch("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson");
        const usgsDocs = await res.json();
        
        const mappedUSGS = (usgsDocs.features || []).map((feature) => ({
          id: feature.id,
          location: feature.properties.place,
          latitude: feature.geometry.coordinates[1],
          longitude: feature.geometry.coordinates[0],
          magnitude: feature.properties.mag,
          depth: feature.geometry.coordinates[2],
          timestamp: new Date(feature.properties.time).toISOString(),
        }));
        setLiveData(mappedUSGS);

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [refreshed]);

  return (
    <div className="min-h-screen bg-er-bg pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-violet flex items-center justify-center">
                <BarChart3 size={16} className="text-white" />
              </div>
              <h1 className="section-title">Seismic Analytics</h1>
            </div>
            <p className="section-sub">Trends and patterns from earthquake event data</p>
          </div>
          <button
            onClick={() => setRefreshed((r) => r + 1)}
            disabled={loading}
            className="btn-secondary btn-sm"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="card p-6 bg-er-800 border-er-700">
                <ResultSkeleton />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-6">

            {/* Row 1: Magnitude distribution + Risk pie */}
            <div className="grid md:grid-cols-2 gap-6">

              {/* Magnitude distribution bar chart */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-er-700 bg-er-800 p-5"
              >
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp size={15} className="text-primary-400" />
                  <h2 className="text-sm font-bold text-white">Magnitude Distribution</h2>
                  <span className="ml-auto text-xs text-slate-500">{allEvents.length} events</span>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={magDist} barSize={32}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1d2a47" vertical={false} />
                    <XAxis dataKey="range" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" name="Events" radius={[6, 6, 0, 0]}>
                      {magDist.map((entry) => (
                        <Cell
                          key={entry.range}
                          fill={
                            entry.range === "6–8" || entry.range === "8+"
                              ? "#dc2626"
                              : entry.range === "4–6"
                              ? "#d97706"
                              : "#4557e3"
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>

              {/* Risk level pie chart */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="rounded-2xl border border-er-700 bg-er-800 p-5"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Globe size={15} className="text-primary-400" />
                  <h2 className="text-sm font-bold text-white">Risk Level Breakdown</h2>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={riskPie}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {riskPie.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i]} stroke="transparent" />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      iconType="circle"
                      iconSize={10}
                      formatter={(v) => <span style={{ color: "#94a3b8", fontSize: 11 }}>{v}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </motion.div>
            </div>

            {/* Row 2: Timeline line chart */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="rounded-2xl border border-er-700 bg-er-800 p-5"
            >
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={15} className="text-primary-400" />
                <h2 className="text-sm font-bold text-white">Events Over Last 7 Days</h2>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={timeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1d2a47" vertical={false} />
                  <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="events"
                    name="Events"
                    stroke="#4557e3"
                    strokeWidth={2.5}
                    dot={{ fill: "#4557e3", strokeWidth: 0, r: 4 }}
                    activeDot={{ r: 6, fill: "#7a98ff" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Summary stats row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Events",     value: allEvents.length,                                                   color: "text-primary-400" },
                { label: "Critical (M≥6)",   value: allEvents.filter((q) => q.magnitude >= 6).length,                   color: "text-red-400"     },
                { label: "Max Magnitude",    value: `M ${allEvents.length ? Math.max(...allEvents.map((q) => q.magnitude)).toFixed(1) : "—"}`, color: "text-amber-400"   },
                { label: "Avg. Depth",       value: allEvents.length ? `${Math.round(allEvents.reduce((a, q) => a + (q.depth || 0), 0) / allEvents.length)} km` : "—", color: "text-emerald-400"  },
              ].map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.05 }}
                  className="rounded-xl border border-er-700 bg-er-800 p-4 text-center"
                >
                  <p className={`text-2xl font-extrabold font-mono ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-slate-500 mt-1">{s.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
