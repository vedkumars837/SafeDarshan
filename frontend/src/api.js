// In local dev, requests go to "/api" and Vite's dev-server proxy (see
// vite.config.js) forwards them to the backend on localhost:8000.
// In a deployed build, there's no dev-server proxy, so VITE_API_BASE must
// point directly at the deployed backend's full URL, e.g.
// https://safedarshan-backend.onrender.com/api
const BASE = import.meta.env.VITE_API_BASE || "/api";

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    let message = `Request failed: ${res.status}`;
    if (typeof body.detail === "string") {
      message = body.detail;
    } else if (Array.isArray(body.detail)) {
      // FastAPI/pydantic validation errors come back as a list of
      // {loc, msg, type} objects - surface the human-readable messages.
      message = body.detail.map((d) => d.msg).join("; ");
    }
    throw new Error(message);
  }
  return res.json();
}

export const api = {
  listSites: () => request("/sites/"),
  getSite: (slug) => request(`/sites/${slug}`),
  simulateTick: (slug) => request(`/sites/${slug}/simulate-tick`, { method: "POST" }),
  getForecast: (slug) => request(`/forecast/${slug}`),
  issueToken: (slug) =>
    request("/queue/token", { method: "POST", body: JSON.stringify({ site_slug: slug }) }),
  listTokens: (slug) => request(`/queue/tokens/${slug}`),
  listAlerts: (slug) => request(`/alerts/${slug}`),
  createAlert: (slug, level, message) =>
    request("/alerts/", {
      method: "POST",
      body: JSON.stringify({ site_slug: slug, level, message }),
    }),
  simulatePanic: (slug, adminToken) =>
    request(`/alerts/${slug}/panic-simulation`, {
      method: "POST",
      headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
    }),
  getRecommendation: (slug) => request(`/forecast/${slug}/recommendation`),
  login: (username, password) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ username, password }) }),
  logout: (adminToken) =>
    request("/auth/logout", {
      method: "POST",
      headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
    }),
  listPrasadItems: () => request("/prasad/items"),
  createPrasadOrder: (order) =>
    request("/prasad/orders", { method: "POST", body: JSON.stringify(order) }),
  listPrasadOrders: (slug) => request(`/prasad/orders/${slug}`),
  updatePrasadOrderStatus: (orderId, status, adminToken) =>
    request(`/prasad/orders/${orderId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
      headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
    }),
  updatePrasadPaymentStatus: (orderId, paymentStatus, adminToken) =>
    request(`/prasad/orders/${orderId}/payment-status`, {
      method: "PATCH",
      body: JSON.stringify({ payment_status: paymentStatus }),
      headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
    }),
};

// Cameras and parking lots aren't in the backend yet (no physical IoT hardware
// to connect to during the hackathon), so this is representative demo data,
// kept on the frontend. Swap for a real /api/cameras and /api/parking
// endpoint once sensors are deployed - the shape below is what those
// endpoints should return.
export const MOCK = {
  camerasBySite: {
    somnath: [
      { name: "Main Entry Gate", count: 412, status: "normal" },
      { name: "Circumambulation Path", count: 698, status: "watch" },
      { name: "Sanctum Approach", count: 930, status: "alert" },
      { name: "East Exit", count: 210, status: "normal" },
      { name: "Parking Lot A", count: 340, status: "normal" },
      { name: "Prasad Counter", count: 180, status: "normal" },
    ],
    dwarka: [
      { name: "Gomti Ghat Entry", count: 305, status: "normal" },
      { name: "Main Sanctum Queue", count: 540, status: "watch" },
      { name: "Bus Stand Approach", count: 260, status: "normal" },
      { name: "Ring Road Gate", count: 190, status: "normal" },
    ],
    ambaji: [
      { name: "Plaza Main Gate", count: 810, status: "alert" },
      { name: "Chachar Chowk", count: 460, status: "watch" },
      { name: "Village Ground Lot", count: 220, status: "normal" },
    ],
    pavagadh: [
      { name: "Ropeway Base Station", count: 380, status: "watch" },
      { name: "Machi Haveli Checkpoint", count: 150, status: "normal" },
      { name: "Foothill Entry", count: 90, status: "normal" },
    ],
  },
  lotsBySite: {
    somnath: [
      { name: "Lot A - Main Gate", fill: 78 },
      { name: "Lot B - Highway Rd", fill: 52 },
      { name: "Lot C - Overflow Ground", fill: 20 },
    ],
    dwarka: [
      { name: "Lot A - Gomti Ghat", fill: 65 },
      { name: "Lot B - Bus Stand", fill: 40 },
      { name: "Lot C - Ring Rd", fill: 24 },
    ],
    ambaji: [
      { name: "Lot A - Plaza", fill: 88 },
      { name: "Lot B - Chachar Chowk", fill: 60 },
      { name: "Lot C - Village Ground", fill: 35 },
    ],
    pavagadh: [
      { name: "Lot A - Ropeway Base", fill: 71 },
      { name: "Lot B - Machi Haveli", fill: 33 },
      { name: "Lot C - Foothill", fill: 12 },
    ],
  },
};
