// Cloudflare Tunnel URL for Clipster server (port 3000)
export const DEFAULT_TUNNEL_URL =
  "https://game-frontier-otherwise-seasonal.trycloudflare.com";

const SERVER_URL_KEY = "clipster_server_url";
const USER_ID_KEY = "clipster_user_id";

export function getServerUrl(): string {
  if (typeof window === "undefined") return "";
  const custom = localStorage.getItem(SERVER_URL_KEY);
  if (custom && custom.trim()) {
    return custom.trim().replace(/\/+$/, "");
  }
  // If running in PC browser at localhost:3000 or an https tunnel directly, use same origin
  const host = window.location.hostname;
  const port = window.location.port;
  if (
    (host === "localhost" && port === "3000") ||
    host.endsWith("trycloudflare.com")
  ) {
    return window.location.origin;
  }
  // Otherwise (Android Capacitor WebView), use the configured Cloudflare Tunnel URL
  return DEFAULT_TUNNEL_URL.replace(/\/+$/, "");
}

export function setServerUrl(url: string) {
  if (typeof window === "undefined") return;
  const clean = url.trim().replace(/\/+$/, "");
  if (clean) {
    localStorage.setItem(SERVER_URL_KEY, clean);
  } else {
    localStorage.removeItem(SERVER_URL_KEY);
  }
}

export function getStoredUserId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(USER_ID_KEY);
}

export function setStoredUserId(userId: string | null) {
  if (typeof window === "undefined") return;
  if (userId) {
    localStorage.setItem(USER_ID_KEY, userId);
  } else {
    localStorage.removeItem(USER_ID_KEY);
  }
}

export async function apiFetch(path: string, options: RequestInit = {}) {
  const base = getServerUrl();
  const userId = getStoredUserId();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (userId) {
    headers["X-User-Id"] = userId;
  }
  return fetch(`${base}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });
}
