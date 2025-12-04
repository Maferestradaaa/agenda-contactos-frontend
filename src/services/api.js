// src/services/api.js
import axios from "axios";

// URL REAL de tu backend en InfinityFree
const API_BASE_URL = "https://maferestradaaa.infinityfreeapp.com/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Adjuntar automáticamente el token en cada petición si existe
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    // Header estándar para la práctica
    config.headers.Authorization = `Bearer ${token}`;
    // Header alternativo para InfinityFree
    config.headers["X-Auth-Token"] = token;
  }
  return config;
});

export default api;

