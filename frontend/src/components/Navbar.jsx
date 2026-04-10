// src/components/Navbar.jsx
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity, LayoutDashboard, History,
  LogOut, Sun, Moon, Menu, X, BarChart3, Radio,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const navLinks = [
  { to: "/dashboard", label: "Live Map",   icon: LayoutDashboard },
  { to: "/analytics", label: "Analytics",  icon: BarChart3 },
  { to: "/history",   label: "History",    icon: History },
];

export default function Navbar() {
  const { isAuthenticated, logout, user } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // Don't render navbar on landing/login
  const hidden = ["/", "/login"].includes(location.pathname);
  if (hidden && !isAuthenticated) return null;

  return (
    <header className="fixed top-0 inset-x-0 z-40">
      <div className="glass-surface border-b border-white/20 dark:border-slate-700/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link to={isAuthenticated ? "/dashboard" : "/"} className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center shadow-glow-sm group-hover:shadow-glow transition-shadow">
                <Activity className="w-4.5 h-4.5 text-white" size={18} />
              </div>
              <div>
                <span className="font-bold text-lg gradient-text tracking-tight">SeismoAI</span>
                <div className="flex items-center gap-1 -mt-1">
                  <Radio size={9} className="text-red-400 animate-pulse" />
                  <span className="text-[9px] text-slate-500 font-medium tracking-widest uppercase">Live Monitoring</span>
                </div>
              </div>
            </Link>

            {/* Desktop links */}
            {isAuthenticated && (
              <nav className="hidden md:flex items-center gap-1">
                {navLinks.map(({ to, label, icon: Icon }) => {
                  const active = location.pathname === to;
                  return (
                    <Link
                      key={to}
                      to={to}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                        active
                          ? "bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300"
                          : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <Icon size={16} />
                      {label}
                    </Link>
                  );
                })}
              </nav>
            )}

            {/* Right controls */}
            <div className="flex items-center gap-2">
              {/* Theme toggle */}
              <button
                onClick={toggle}
                className="btn-ghost btn-sm rounded-xl p-2"
                aria-label="Toggle theme"
              >
                {dark ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-slate-600" />}
              </button>

              {isAuthenticated ? (
                <>
                  {/* User avatar */}
                  {user?.name && (
                    <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-500 to-accent-violet flex items-center justify-center text-white text-xs font-bold">
                        {user.name[0].toUpperCase()}
                      </div>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{user.name}</span>
                    </div>
                  )}
                  <button onClick={handleLogout} className="btn-secondary btn-sm hidden sm:flex">
                    <LogOut size={15} /> Logout
                  </button>
                  {/* Mobile menu toggle */}
                  <button onClick={() => setOpen((o) => !o)} className="btn-ghost btn-sm md:hidden p-2">
                    {open ? <X size={20} /> : <Menu size={20} />}
                  </button>
                </>
              ) : (
                <Link to="/login" className="btn-primary btn-sm">Sign In</Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && isAuthenticated && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="md:hidden bg-white dark:bg-surface-850 border-b border-slate-200 dark:border-slate-700 px-4 py-3 space-y-1"
        >
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <Icon size={16} /> {label}
            </Link>
          ))}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition"
          >
            <LogOut size={16} /> Logout
          </button>
        </motion.div>
      )}
    </header>
  );
}
