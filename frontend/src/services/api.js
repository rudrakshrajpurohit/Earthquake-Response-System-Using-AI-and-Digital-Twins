// src/services/api.js
// Central Axios instance + earthquake-domain API functions

import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "/api";

/* ── Axios instance ────────────────────────────────────────── */
const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global 401 → clear token and redirect
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

/* ── Auth endpoints ────────────────────────────────────────── */
export const registerUser = async ({ name, email, password }) => {
  const { data } = await api.post("/auth/register", { name, email, password });
  return data;
};

// FastAPI OAuth2PasswordRequestForm expects form-encoded data
export const loginUser = async ({ email, password }) => {
  const params = new URLSearchParams();
  params.append("username", email);
  params.append("password", password);
  const { data } = await api.post("/auth/login", params, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
  return data; // { access_token, token_type }
};

/* ── Earthquake data ────────────────────────────────────────── */
// GET /earthquakes — live feed of recent earthquake events
export const getEarthquakes = async () => {
  const { data } = await api.get("/earthquakes");
  return data;
};

/* ── AI Prediction ──────────────────────────────────────────── */
/* ── AI Prediction ──────────────────────────────────────────── */
// POST /process — original general process hook
export const predictEarthquake = async (input_data, parameters = {}) => {
  const { data } = await api.post("/process", { input_data, parameters });
  return data;
};

// POST /simulate — dedicated simulation API 
export const simulateDisaster = async (latitude, longitude, magnitude, depth) => {
  const { data } = await api.post("/simulate", { latitude, longitude, magnitude, depth });
  return data;
};

/* ── History endpoints ──────────────────────────────────────── */
// GET /history — past predictions made by the current user
export const getEarthquakeHistory = async () => {
  const { data } = await api.get("/history");
  return data;
};

// GET /result/:id — fetch a single prediction record
export const getResultById = async (id) => {
  const { data } = await api.get(`/result/${id}`);
  return data;
};

export default api;
