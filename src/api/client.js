// Centralized API/WebSocket client for the SafeWatch backend (backend.py).
// Every function here maps to a route that genuinely exists in backend.py.
// Nothing in this file invents data -- callers are responsible for
// rendering an empty/error state when a call fails or returns nothing.

const API_BASE = "http://localhost:8000";
const WS_URL = "ws://localhost:8000/ws";

async function getJSON(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`${path} -> HTTP ${res.status}`);
  return res.json();
}

export async function fetchHealth() {
  // GET / -> {"status": "SafeWatch running"}
  return getJSON("/");
}

export async function fetchIncidents() {
  // GET /incidents -> last 100 incident objects, oldest first from the log
  const data = await getJSON("/incidents");
  return [...data].reverse();
}

export async function fetchAnalytics() {
  // GET /analytics -> { total, tiers: {...}, hazard_counts: {...} }
  return getJSON("/analytics");
}

export async function fetchStats() {
  // GET /stats -> { total, CRITICAL, HIGH, MEDIUM, LOW }
  return getJSON("/stats");
}

export async function fetchSeverityWeights() {
  // GET /config/severity -> { class: weight, ... }
  return getJSON("/config/severity");
}

export async function saveSeverityWeights(weights) {
  // POST /config/severity -> persists and echoes back the merged weights
  const res = await fetch(`${API_BASE}/config/severity`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(weights),
  });
  if (!res.ok) throw new Error(`save severity -> HTTP ${res.status}`);
  return res.json();
}

// Opens the real detection WebSocket. Returns the raw WebSocket so the
// caller owns its lifecycle (onmessage/onerror/onclose, close()).
export function openDetectionSocket(source) {
  const ws = new WebSocket(WS_URL);
  ws.addEventListener("open", () => {
    ws.send(JSON.stringify({ source }));
  });
  return ws;
}

export const BACKEND_HTTP_BASE = API_BASE;
