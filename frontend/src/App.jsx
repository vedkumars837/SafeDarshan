import { useEffect, useState, useCallback } from "react";
import { api, MOCK } from "./api";
import RoleGate from "./components/RoleGate";
import Sidebar from "./components/Sidebar";
import OverviewTab from "./components/OverviewTab";
import QueueTab from "./components/QueueTab";
import IotTab from "./components/IotTab";
import EmergencyTab from "./components/EmergencyTab";
import TrafficTab from "./components/TrafficTab";
import PilgrimAppTab from "./components/PilgrimAppTab";
import AccessibilityTab from "./components/AccessibilityTab";
import PrasadTab from "./components/PrasadTab";
import AdminPrasadOrders from "./components/AdminPrasadOrders";

const ADMIN_ONLY_TABS = new Set(["queue", "iot", "emergency"]);

function getInitialTheme() {
  const saved = localStorage.getItem("safedarshan-theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export default function App() {
  const [role, setRole] = useState(null); // null | "user" | "admin"
  const [adminToken, setAdminToken] = useState(null);
  const [theme, setTheme] = useState(getInitialTheme);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [sites, setSites] = useState([]);
  const [activeSlug, setActiveSlug] = useState("somnath");
  const [activeTab, setActiveTab] = useState("overview");
  const [forecast, setForecast] = useState([]);
  const [tokens, setTokens] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("safedarshan-theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }

  const activeSite = sites.find((s) => s.slug === activeSlug);

  const refreshSiteData = useCallback(async (slug) => {
    try {
      const [f, t, a] = await Promise.all([
        api.getForecast(slug),
        api.listTokens(slug),
        api.listAlerts(slug),
      ]);
      setForecast(f);
      setTokens(t);
      setAlerts(a);
      setError("");
    } catch (e) {
      setError(e.message + " — is the FastAPI backend running on :8000?");
    }
  }, []);

  useEffect(() => {
    if (!role) return;
    api.listSites().then(setSites).catch((e) => setError(e.message));
  }, [role]);

  useEffect(() => {
    if (!role) return;
    refreshSiteData(activeSlug);
  }, [role, activeSlug, refreshSiteData]);

  // Live-feed simulation: nudges density periodically, same role the
  // real IoT/CV pipeline would play once cameras and sensors are wired in.
  useEffect(() => {
    if (!role) return;
    const id = setInterval(async () => {
      try {
        const updated = await api.simulateTick(activeSlug);
        setSites((prev) => prev.map((s) => (s.slug === updated.slug ? updated : s)));
      } catch {
        // backend offline - ignore, error banner already shown
      }
    }, 4000);
    return () => clearInterval(id);
  }, [role, activeSlug]);

  function handleEnterAsUser() {
    setRole("user");
    setActiveTab("overview");
  }

  function handleEnterAsAdmin(token) {
    setAdminToken(token);
    setRole("admin");
    setActiveTab("overview");
  }

  async function handleLogout() {
    if (adminToken) {
      api.logout(adminToken).catch(() => {});
    }
    setRole(null);
    setAdminToken(null);
    setActiveTab("overview");
  }

  async function handleIssueToken() {
    try {
      const token = await api.issueToken(activeSlug);
      refreshSiteData(activeSlug);
      return { ok: true, token };
    } catch (e) {
      setError(e.message);
      return { ok: false, error: e.message };
    }
  }

  async function handlePanicSim() {
    try {
      await api.simulatePanic(activeSlug, adminToken);
      const updated = await api.getSite(activeSlug);
      setSites((prev) => prev.map((s) => (s.slug === updated.slug ? updated : s)));
      refreshSiteData(activeSlug);
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleCreateAlert(level, message) {
    try {
      await api.createAlert(activeSlug, level, message);
      refreshSiteData(activeSlug);
    } catch (e) {
      setError(e.message);
    }
  }

  if (!role) {
    return (
      <RoleGate
        onEnterAsUser={handleEnterAsUser}
        onEnterAsAdmin={handleEnterAsAdmin}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  // Defense in depth: even if activeTab somehow points at an admin-only tab
  // (e.g. leftover state), non-admins never render it.
  const safeActiveTab = role !== "admin" && ADMIN_ONLY_TABS.has(activeTab) ? "overview" : activeTab;

  return (
    <div className="app">
      <div className="mobile-topbar">
        <button className="hamburger-btn" onClick={() => setMobileNavOpen(true)} aria-label="Open menu">
          <span /><span /><span />
        </button>
        <div className="mobile-topbar-brand">
          <div className="brand-mark" style={{ width: 26, height: 26, fontSize: 11 }}>SD</div>
          SafeDarshan
        </div>
      </div>
      {mobileNavOpen && <div className="sidebar-backdrop" onClick={() => setMobileNavOpen(false)} />}
      <Sidebar
        sites={sites}
        activeSlug={activeSlug}
        onSelectSite={setActiveSlug}
        activeTab={safeActiveTab}
        onSelectTab={setActiveTab}
        onLogoClick={() => setActiveTab("overview")}
        role={role}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={toggleTheme}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />
      <div className="main">
        <div className="topbar">
          {activeSite && (
            <div>
              <h1>{activeSite.name} — command center</h1>
              <div className="meta">{activeSite.tagline}</div>
            </div>
          )}
          <div className="sim-badge" title="Density values are randomly nudged every few seconds to demonstrate the real-time architecture. In production this same field would be fed by the YOLOv8 camera pipeline and IoT counters instead.">
            <span className="sim-dot" />
            Simulated live feed — not connected to real sensors
          </div>
        </div>

        {error && <div className="error">{error}</div>}

        {activeSite && safeActiveTab === "overview" && (
          <OverviewTab site={activeSite} forecast={forecast} tokens={tokens} alerts={alerts} />
        )}
        {role === "admin" && activeSite && safeActiveTab === "queue" && (
          <QueueTab site={activeSite} tokens={tokens} onIssueToken={handleIssueToken} />
        )}
        {role === "admin" && safeActiveTab === "iot" && (
          <IotTab cameras={MOCK.camerasBySite[activeSlug] || []} site={activeSite} onCreateAlert={handleCreateAlert} />
        )}
        {role === "admin" && safeActiveTab === "emergency" && (
          <EmergencyTab alerts={alerts} onSimulatePanic={handlePanicSim} />
        )}
        {safeActiveTab === "traffic" && (
          <TrafficTab lots={MOCK.lotsBySite[activeSlug] || []} />
        )}
        {activeSite && safeActiveTab === "app" && (
          <PilgrimAppTab site={activeSite} onIssueToken={handleIssueToken} />
        )}
        {safeActiveTab === "accessibility" && (
          <AccessibilityTab alerts={alerts} onCreateAlert={handleCreateAlert} activeSlug={activeSlug} />
        )}
        {safeActiveTab === "prasad" && role === "admin" && (
          <AdminPrasadOrders site={activeSite} activeSlug={activeSlug} adminToken={adminToken} />
        )}
        {safeActiveTab === "prasad" && role === "user" && (
          <PrasadTab site={activeSite} activeSlug={activeSlug} />
        )}
      </div>
    </div>
  );
}
