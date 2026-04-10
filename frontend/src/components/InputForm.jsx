// src/components/InputForm.jsx
import { useState } from "react";
import { motion } from "framer-motion";
import { Send, Sparkles } from "lucide-react";

/**
 * Props:
 *  onSubmit(inputText, params) → called when user clicks send
 *  loading (bool)
 */
export default function InputForm({ onSubmit, loading }) {
  const [text, setText] = useState("");
  const [charCount, setCharCount] = useState(0);
  const MAX = 2000;

  const handleChange = (e) => {
    setText(e.target.value);
    setCharCount(e.target.value.length);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    onSubmit(trimmed, {});
    setText("");
    setCharCount(0);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleSubmit(e);
  };

  const pct = (charCount / MAX) * 100;
  const countColor = pct > 90 ? "text-red-500" : pct > 70 ? "text-amber-500" : "text-slate-400";

  return (
    <form onSubmit={handleSubmit} className="w-full">
      {/* Textarea wrapper */}
      <div className="relative card dark:bg-surface-850 overflow-hidden focus-within:ring-2 focus-within:ring-primary-500 transition-all duration-200">
        {/* Glowing top border when focused */}
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-primary-500 via-accent-violet to-accent-cyan opacity-0 focus-within:opacity-100 transition-opacity" />

        <textarea
          id="ai-input"
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Describe your situation or enter data for AI analysis…"
          rows={5}
          maxLength={MAX}
          disabled={loading}
          className="w-full bg-transparent px-5 pt-4 pb-12 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 resize-none focus:outline-none disabled:opacity-60"
        />

        {/* Bottom bar */}
        <div className="absolute bottom-0 inset-x-0 px-4 py-2.5 flex items-center justify-between border-t border-slate-100 dark:border-slate-700/60 bg-white dark:bg-surface-850">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <kbd className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-mono text-[10px]">Ctrl</kbd>
            <span>+</span>
            <kbd className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-mono text-[10px]">↵</kbd>
            <span className="hidden sm:inline">to send</span>
          </div>
          <span className={`text-xs font-mono ${countColor}`}>
            {charCount}/{MAX}
          </span>
        </div>
      </div>

      {/* Submit button */}
      <motion.button
        type="submit"
        disabled={!text.trim() || loading}
        id="submit-btn"
        className="btn-primary btn-md w-full mt-3 group"
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
      >
        {loading ? (
          <>
            <motion.div
              className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
            />
            Processing…
          </>
        ) : (
          <>
            <Sparkles size={16} className="group-hover:scale-110 transition-transform" />
            Analyze with AI
            <Send size={15} className="ml-auto" />
          </>
        )}
      </motion.button>
    </form>
  );
}
