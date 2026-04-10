// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { loginUser, registerUser } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken]   = useState(() => localStorage.getItem("token"));
  const [user,  setUser]    = useState(() => {
    try { return JSON.parse(localStorage.getItem("user")) || null; }
    catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  const isAuthenticated = !!token;

  /* Login */
  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const data = await loginUser({ email, password });
      localStorage.setItem("token", data.access_token);
      setToken(data.access_token);
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.detail || "Login failed. Please try again.";
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  /* Register */
  const register = useCallback(async (name, email, password) => {
    setLoading(true);
    try {
      const data = await registerUser({ name, email, password });
      localStorage.setItem("user", JSON.stringify({ id: data.id, name: data.name, email: data.email }));
      setUser({ id: data.id, name: data.name, email: data.email });
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.detail || "Registration failed. Please try again.";
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  /* Logout */
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, isAuthenticated, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
