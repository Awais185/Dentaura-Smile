import axios from "axios";

// Generate (or reuse) a stable cart ID stored in localStorage.
// This makes the cart survive page refreshes, browser restarts, and CORS/session issues.
function getSessionKey() {
  let key = localStorage.getItem("dentaura_session_key");
  if (!key) {
    key = "cart_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem("dentaura_session_key", key);
  }
  return key;
}

const api = axios.create({
  baseURL: "http://localhost:8000/api",
  withCredentials: true,
});

// Attach the session key to every request
api.interceptors.request.use((config) => {
  config.headers["X-Session-Key"] = getSessionKey();
  return config;
});

export default api;