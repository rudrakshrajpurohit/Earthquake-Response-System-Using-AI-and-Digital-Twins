// src/components/Loader.jsx
import { motion } from "framer-motion";

/* ── Full-screen / overlay loader ─────────────────────────── */
export function FullLoader() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 dark:bg-surface-900/70 backdrop-blur-sm">
      <SpinnerRing size={56} />
    </div>
  );
}

/* ── Inline spinner ────────────────────────────────────────── */
export function SpinnerRing({ size = 32, className = "" }) {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
      style={{ width: size, height: size }}
      className={`rounded-full border-[3px] border-primary-200 dark:border-primary-900 border-t-primary-600 dark:border-t-primary-400 ${className}`}
    />
  );
}

/* ── Pulsing dots loader ───────────────────────────────────── */
export function DotsLoader({ className = "" }) {
  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-2 h-2 rounded-full bg-primary-500 dark:bg-primary-400"
          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.2 }}
        />
      ))}
    </div>
  );
}

/* ── Processing card skeleton ──────────────────────────────── */
export function ResultSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="h-4 skeleton w-1/4 rounded" />
      <div className="h-3 skeleton w-full rounded" />
      <div className="h-3 skeleton w-5/6 rounded" />
      <div className="h-3 skeleton w-4/6 rounded" />
      <div className="h-3 skeleton w-3/5 rounded" />
    </div>
  );
}

/* ── AI Thinking animation ─────────────────────────────────── */
export function AIThinkingLoader() {
  return (
    <div className="flex flex-col items-center gap-4 py-8">
      {/* Orbiting rings */}
      <div className="relative w-16 h-16">
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-primary-400/30"
          animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0.2, 0.6] }}
          transition={{ repeat: Infinity, duration: 2 }}
        />
        <motion.div
          className="absolute inset-2 rounded-full border-2 border-accent-violet/40"
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.1, 0.5] }}
          transition={{ repeat: Infinity, duration: 2, delay: 0.3 }}
        />
        <div className="absolute inset-4 rounded-full bg-gradient-to-br from-primary-500 to-accent-violet flex items-center justify-center shadow-glow">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
          />
        </div>
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">AI is processing…</p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Analyzing your input</p>
      </div>
      <DotsLoader />
    </div>
  );
}
