const API_BASE_FALLBACK = 'http://127.0.0.1:8000';

/**
 * Performs a fetch against the Vite-proxied `/api/...` path first and falls back
 * to the local FastAPI origin when the proxy is unavailable.
 */
export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  try {
    const proxied = await fetch(normalizedPath, init);
    if (proxied.ok) {
      return proxied;
    }
  } catch {
    // Fall through to direct backend origin
  }
  return fetch(`${API_BASE_FALLBACK}${normalizedPath}`, init);
}
