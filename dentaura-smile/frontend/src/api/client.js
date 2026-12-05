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
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  withCredentials: true,
});

const backendOrigin = (
  import.meta.env.VITE_API_ORIGIN || "http://130.210.64.150:8000"
).replace(/\/+$/, "");

function useSecureMediaProxy(url) {
  const mediaPrefix = `${backendOrigin}/media/`;
  return typeof url === "string" && url.startsWith(mediaPrefix)
    ? url.slice(backendOrigin.length)
    : url;
}

function rewriteImageUrls(value) {
  if (Array.isArray(value)) {
    value.forEach(rewriteImageUrls);
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (key === "image" && typeof child === "string") {
        value[key] = useSecureMediaProxy(child);
      } else {
        rewriteImageUrls(child);
      }
    }
  }
  return value;
}

api.interceptors.response.use((response) => {
  response.data = rewriteImageUrls(response.data);
  return response;
});

const GET_CACHE_TTL_MS = 30_000;
const MAX_GET_CACHE_ENTRIES = 100;
const getCache = new Map();
const pendingGets = new Map();

export function getCached(url, config = {}, ttlMs = GET_CACHE_TTL_MS) {
  const paramsKey = JSON.stringify(config.params || {});
  const cacheKey = `${url}?${paramsKey}`;
  const cached = getCache.get(cacheKey);

  if (cached && cached.expiresAt > Date.now()) {
    return Promise.resolve(cached.response);
  }

  const pending = pendingGets.get(cacheKey);
  if (pending) return pending;

  const request = api.get(url, config)
    .then((response) => {
      if (getCache.size >= MAX_GET_CACHE_ENTRIES) {
        getCache.delete(getCache.keys().next().value);
      }
      getCache.set(cacheKey, {
        response,
        expiresAt: Date.now() + ttlMs,
      });
      return response;
    })
    .finally(() => {
      pendingGets.delete(cacheKey);
    });

  pendingGets.set(cacheKey, request);
  return request;
}

// Attach the session key to every request
api.interceptors.request.use((config) => {
  config.headers["X-Session-Key"] = getSessionKey();
  return config;
});

export default api;