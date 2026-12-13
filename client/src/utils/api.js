const API_BASE = import.meta.env.VITE_API_URL || "";

export const fetcher = async (url, options = {}, timeoutMs = 10000) => {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);

  const fullUrl = url.startsWith('http') ? url : `${API_BASE}${url}`;

  try {
    return await fetch(fullUrl, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timeout);
  }
};

export const fetchWithTimeout = fetcher;
