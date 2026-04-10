import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingPage    from "./pages/LandingPage";
import LoginRegister  from "./pages/LoginRegister";
import Dashboard      from "./pages/Dashboard";
import History        from "./pages/History";
import Analytics      from "./pages/Analytics";
import ResultDetail   from "./pages/ResultDetail";

function AppRoutes() {
  const location = useLocation();

  return (
    <>
      <Navbar />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* Public */}
          <Route path="/"      element={<LandingPage />} />
          <Route path="/login" element={<LoginRegister />} />

          {/* Protected */}
          <Route path="/dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />
          <Route path="/analytics" element={
            <ProtectedRoute><Analytics /></ProtectedRoute>
          } />
          <Route path="/history" element={
            <ProtectedRoute><History /></ProtectedRoute>
          } />
          <Route path="/history/:id" element={
            <ProtectedRoute><ResultDetail /></ProtectedRoute>
          } />

          {/* Catch‑all */}
          <Route path="*" element={
            <div className="min-h-screen flex items-center justify-center flex-col gap-4 bg-surface-50 dark:bg-surface-900">
              <h1 className="text-6xl font-black gradient-text">404</h1>
              <p className="text-slate-500 dark:text-slate-400">This page doesn&apos;t exist.</p>
              <a href="/" className="btn-primary btn-sm">Go Home</a>
            </div>
          } />
        </Routes>
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
