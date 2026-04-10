// src/pages/LandingPage.jsx
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ShieldAlert, Zap, BrainCircuit, BarChart3,
  ChevronRight, ArrowRight, Star,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const features = [
  {
    icon: BrainCircuit,
    color: "from-violet-500 to-purple-600",
    title: "AI-Powered Analysis",
    desc: "Real-time processing powered by advanced language models to assess risks and recommend actions.",
  },
  {
    icon: Zap,
    color: "from-amber-400 to-orange-500",
    title: "Instant Response",
    desc: "Sub-second AI inference delivers actionable insights before critical moments pass.",
  },
  {
    icon: BarChart3,
    color: "from-cyan-400 to-sky-600",
    title: "Historical Intelligence",
    desc: "Review patterns from past events to continuously improve your disaster response strategy.",
  },
  {
    icon: ShieldAlert,
    color: "from-emerald-400 to-teal-600",
    title: "Situation Monitoring",
    desc: "Multi-dimensional situational awareness combining inputs from multiple data streams.",
  },
];

const stats = [
  { label: "Incidents Analyzed", value: "24K+" },
  { label: "Response Accuracy", value: "97.4%" },
  { label: "Avg. Processing", value: "<1.2s" },
  { label: "Agencies Served", value: "150+" },
];

export default function LandingPage() {
  const { dark, toggle } = useTheme();

  return (
    <div className="min-h-screen bg-hero-light dark:bg-hero-dark overflow-x-hidden">

      {/* ── Navbar (minimal, standalone) ─────────────────────── */}
      <nav className="fixed top-0 inset-x-0 z-40 glass-surface border-b border-white/20 dark:border-slate-700/30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-violet flex items-center justify-center shadow-glow-sm">
              <ShieldAlert size={18} className="text-white" />
            </div>
            <span className="font-bold text-lg gradient-text">GuardianAI</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggle}
              className="btn-ghost btn-sm p-2 rounded-xl"
              aria-label="Toggle theme"
            >
              {dark ? "🌙" : "☀️"}
            </button>
            <Link to="/login" className="btn-secondary btn-sm">Sign in</Link>
            <Link to="/login?mode=register" className="btn-primary btn-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative pt-40 pb-24 px-6 text-center max-w-5xl mx-auto">
        {/* Ambient glow */}
        <div className="absolute top-24 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary-400/10 dark:bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary-200 dark:border-primary-800 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs font-semibold mb-6">
            <Star size={12} fill="currentColor" />
            AI-Powered Disaster Management System
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.1] mb-6">
            Smart Response<br />
            <span className="gradient-text">for Critical Moments</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            GuardianAI transforms raw situational data into precise, actionable intelligence — helping
            emergency responders make faster, smarter decisions when every second counts.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/login?mode=register" className="btn-primary btn-xl group">
              Get Started Free
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/login" className="btn-secondary btn-xl">
              Sign In <ChevronRight size={18} />
            </Link>
          </div>
        </motion.div>

        {/* Hero mockup card */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
          className="relative mt-20 mx-auto max-w-3xl"
        >
          <div className="card-glass p-6 text-left shadow-2xl">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-amber-400" />
              <div className="w-3 h-3 rounded-full bg-emerald-400" />
              <span className="ml-2 text-xs text-slate-400 font-mono">ai_analysis.txt</span>
            </div>
            <div className="space-y-2 font-mono text-sm">
              <p className="text-slate-400 dark:text-slate-500"><span className="text-primary-500">&gt;</span> Input: Wildfire reported near urban boundary, 40 km/h winds, low humidity...</p>
              <p className="text-slate-500">Processing with AI model...</p>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{ delay: 1, duration: 1.5 }}
                className="h-1 rounded-full bg-gradient-to-r from-primary-500 to-accent-violet"
              />
              <p className="text-emerald-400 dark:text-emerald-400">✔ Analysis complete in 1.1s</p>
              <p className="text-slate-200 dark:text-slate-300"><span className="text-accent-cyan">RISK:</span> High (8.7/10) — Immediate evacuation advisory recommended for zones A-D</p>
            </div>
          </div>
          {/* Glow below card */}
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-2/3 h-12 bg-primary-500/10 blur-2xl rounded-full" />
        </motion.div>
      </section>

      {/* ── Stats bar ─────────────────────────────────────────── */}
      <section className="py-12 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="text-center"
            >
              <p className="text-3xl font-extrabold gradient-text">{s.value}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Features grid ─────────────────────────────────────── */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-3">
              Built for the <span className="gradient-text">front line</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
              Every feature engineered to reduce response time and improve decision accuracy under pressure.
            </p>
          </motion.div>
          <div className="grid sm:grid-cols-2 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card p-6 group hover:shadow-lg dark:hover:shadow-slate-800/80 transition-shadow"
              >
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-sm group-hover:scale-105 transition-transform`}>
                  <f.icon size={22} className="text-white" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-1.5">{f.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA banner ────────────────────────────────────────── */}
      <section className="py-20 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center card p-12 bg-gradient-to-br from-primary-600 to-accent-violet border-0 relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23fff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }}
          />
          <h2 className="text-3xl font-extrabold text-white mb-3 relative">Ready to deploy intelligence?</h2>
          <p className="text-primary-100 mb-8 relative">Join agencies already relying on GuardianAI for mission-critical decisions.</p>
          <Link to="/login?mode=register" className="btn bg-white text-primary-700 hover:bg-primary-50 btn-lg font-bold shadow-lg">
            Start for Free <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>

      {/* ── Footer ────────────────────────────────────────────── */}
      <footer className="border-t border-slate-200 dark:border-slate-700/60 py-8 px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldAlert size={16} className="text-primary-500" />
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">GuardianAI</span>
          </div>
          <p className="text-xs text-slate-400">© {new Date().getFullYear()} AI Disaster Management System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
