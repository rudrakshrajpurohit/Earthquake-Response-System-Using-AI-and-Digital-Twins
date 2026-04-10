// src/pages/LoginRegister.jsx
import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, ShieldAlert, Mail, Lock, User, ArrowRight, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../hooks/useToast";
import { useTheme } from "../context/ThemeContext";
import ToastContainer from "../components/ToastContainer";
import { SpinnerRing } from "../components/Loader";

export default function LoginRegister() {
  const [params]   = useSearchParams();
  const [mode, setMode] = useState(params.get("mode") === "register" ? "register" : "login");

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [apiError, setApiError] = useState("");

  const { login, register, loading, isAuthenticated } = useAuth();
  const { dark, toggle } = useTheme();
  const { toasts, showToast, dismissToast } = useToast();
  const navigate = useNavigate();

  // Already logged in?
  useEffect(() => {
    if (isAuthenticated) navigate("/dashboard");
  }, [isAuthenticated, navigate]);

  // Sync mode from URL
  useEffect(() => {
    setMode(params.get("mode") === "register" ? "register" : "login");
    setErrors({});
    setApiError("");
  }, [params]);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: "" }));
    setApiError("");
  };

  /* ── Validation ───────────────────────────────────────── */
  const validate = () => {
    const e = {};
    if (mode === "register" && !form.name.trim()) e.name = "Full name is required";
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = "Enter a valid email address";
    if (form.password.length < 6) e.password = "Password must be at least 6 characters";
    if (mode === "register" && form.password !== form.confirm) e.confirm = "Passwords do not match";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* ── Submit ───────────────────────────────────────────── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setApiError("");
    if (mode === "login") {
      const res = await login(form.email, form.password);
      if (res.success) {
        showToast("Welcome back!", "success");
        navigate("/dashboard");
      } else {
        setApiError(res.message);
      }
    } else {
      const res = await register(form.name, form.email, form.password);
      if (res.success) {
        showToast("Account created! Please sign in.", "success");
        setMode("login");
        setForm((f) => ({ ...f, password: "", confirm: "" }));
      } else {
        setApiError(res.message);
      }
    }
  };

  const switchMode = () => {
    setMode((m) => (m === "login" ? "register" : "login"));
    setErrors({});
    setApiError("");
  };

  return (
    <div className="min-h-screen flex bg-hero-light dark:bg-hero-dark">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* ── Left decorative panel ──────────────────────────── */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-primary-600 to-accent-violet p-12 relative overflow-hidden">
        {/* Pattern overlay */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23fff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }}
        />
        {/* Logo */}
        <div className="flex items-center gap-3 relative">
          <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
            <ShieldAlert size={22} className="text-white" />
          </div>
          <span className="text-white font-bold text-xl">GuardianAI</span>
        </div>

        {/* Copy */}
        <div className="relative">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-4xl font-extrabold text-white leading-tight mb-4"
          >
            AI-powered<br />disaster response<br />starts here.
          </motion.h2>
          <p className="text-primary-100 text-sm leading-relaxed max-w-sm">
            Join emergency management teams using GuardianAI to analyze threats, coordinate response, and save lives.
          </p>

          {/* Floating card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8 p-4 rounded-2xl bg-white/10 backdrop-blur border border-white/20 text-white text-sm"
          >
            <div className="flex items-center gap-2 mb-2 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              AI Analysis Active
            </div>
            <p className="text-white/70 text-xs">Processing 14 active situations across regions A–G</p>
          </motion.div>
        </div>

        <p className="text-primary-200 text-xs relative">Trusted by 150+ agencies worldwide</p>
      </div>

      {/* ── Right: form panel ──────────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 relative">
        {/* Theme toggle */}
        <button onClick={toggle} className="absolute top-5 right-5 btn-ghost btn-sm p-2 rounded-xl">
          {dark ? "🌙" : "☀️"}
        </button>

        {/* Mobile logo */}
        <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
          <ShieldAlert size={24} className="text-primary-600 dark:text-primary-400" />
          <span className="font-bold text-xl gradient-text">GuardianAI</span>
        </Link>

        <div className="w-full max-w-md">
          {/* Mode tabs */}
          <div className="flex rounded-xl border border-slate-200 dark:border-slate-700 p-1 mb-8 bg-slate-100 dark:bg-slate-800">
            {["login", "register"].map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setErrors({}); setApiError(""); }}
                className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${
                  mode === m
                    ? "bg-white dark:bg-slate-900 text-primary-600 dark:text-primary-400 shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                }`}
              >
                {m === "login" ? "Sign In" : "Create Account"}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.form
              key={mode}
              onSubmit={handleSubmit}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {mode === "login" ? "Welcome back" : "Create your account"}
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {mode === "login"
                    ? "Sign in to continue to your dashboard"
                    : "Set up your GuardianAI account today"}
                </p>
              </div>

              {/* API error banner */}
              {apiError && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm"
                >
                  <AlertCircle size={16} className="shrink-0" />
                  {apiError}
                </motion.div>
              )}

              {/* Name (register only) */}
              {mode === "register" && (
                <div>
                  <label htmlFor="name" className="input-label">Full Name</label>
                  <div className="relative">
                    <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="name" name="name" type="text" autoComplete="name"
                      placeholder="Jane Smith"
                      value={form.name} onChange={handleChange}
                      className={`input-field pl-10 ${errors.name ? "border-red-400 focus:ring-red-400" : ""}`}
                    />
                  </div>
                  {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                </div>
              )}

              {/* Email */}
              <div>
                <label htmlFor="email" className="input-label">Email Address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="email" name="email" type="email" autoComplete="email"
                    placeholder="you@example.com"
                    value={form.email} onChange={handleChange}
                    className={`input-field pl-10 ${errors.email ? "border-red-400 focus:ring-red-400" : ""}`}
                  />
                </div>
                {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="input-label">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="password" name="password" type={showPwd ? "text" : "password"} autoComplete="current-password"
                    placeholder="••••••••"
                    value={form.password} onChange={handleChange}
                    className={`input-field pl-10 pr-10 ${errors.password ? "border-red-400 focus:ring-red-400" : ""}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((s) => !s)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
              </div>

              {/* Confirm (register) */}
              {mode === "register" && (
                <div>
                  <label htmlFor="confirm" className="input-label">Confirm Password</label>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="confirm" name="confirm" type={showPwd ? "text" : "password"}
                      placeholder="••••••••"
                      value={form.confirm} onChange={handleChange}
                      className={`input-field pl-10 ${errors.confirm ? "border-red-400 focus:ring-red-400" : ""}`}
                    />
                  </div>
                  {errors.confirm && <p className="text-xs text-red-500 mt-1">{errors.confirm}</p>}
                </div>
              )}

              {/* Submit */}
              <motion.button
                type="submit"
                disabled={loading}
                id="auth-submit-btn"
                className="btn-primary btn-md w-full mt-2"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
              >
                {loading ? (
                  <><SpinnerRing size={18} /> Processing…</>
                ) : (
                  <>{mode === "login" ? "Sign In" : "Create Account"} <ArrowRight size={16} /></>
                )}
              </motion.button>

              {/* Switch mode link */}
              <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                {mode === "login" ? "Don't have an account?" : "Already have an account?"}
                {" "}
                <button type="button" onClick={switchMode} className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">
                  {mode === "login" ? "Create one" : "Sign in"}
                </button>
              </p>
            </motion.form>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
