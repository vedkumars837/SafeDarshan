const SITE_SLUGS = ["somnath", "dwarka", "ambaji", "pavagadh"];

const TABS = [
  { id: "overview", label: "Overview", icon: "◎", adminOnly: false },
  { id: "queue", label: "Smart queue", icon: "▤", adminOnly: true },
  { id: "iot", label: "Surveillance & IoT", icon: "◫", adminOnly: true },
  { id: "emergency", label: "Emergency", icon: "⚠", adminOnly: true },
  { id: "traffic", label: "Traffic & parking", icon: "⛨", adminOnly: false },
  { id: "app", label: "My Darshan", icon: "▣", adminOnly: false },
  { id: "accessibility", label: "Accessibility & Safety", icon: "♿", adminOnly: false },
  { id: "prasad", label: "Prasad Delivery", icon: "🪔", adminOnly: false },
];

export default function Sidebar({
  sites, activeSlug, onSelectSite, activeTab, onSelectTab, onLogoClick,
  role, onLogout, theme, onToggleTheme, mobileOpen, onCloseMobile,
}) {
  const visibleTabs = TABS.filter((t) => role === "admin" || !t.adminOnly);

  // On mobile, any navigation action should also close the slide-in drawer.
  // onCloseMobile is undefined/no-op friendly on desktop since it's only
  // ever passed down from App.jsx, which always provides it.
  function selectSite(slug) {
    onSelectSite(slug);
    onCloseMobile && onCloseMobile();
  }
  function selectTab(id) {
    onSelectTab(id);
    onCloseMobile && onCloseMobile();
  }
  function logoClick() {
    onLogoClick();
    onCloseMobile && onCloseMobile();
  }

  return (
    <div className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
      <button className="brand" onClick={logoClick} title="Back to overview">
        <div className="brand-mark">SD</div>
        <div>
          <div className="brand-name">SafeDarshan</div>
          <div className="brand-sub">Crowd command center</div>
        </div>
      </button>

      <div className="role-badge">{role === "admin" ? "Admin session" : "Pilgrim (no login)"}</div>

      <div className="section-label">Pilgrimage site</div>
      {SITE_SLUGS.map((slug) => {
        const s = sites.find((x) => x.slug === slug);
        return (
          <button
            key={slug}
            className={`sitebtn ${slug === activeSlug ? "active" : ""}`}
            onClick={() => selectSite(slug)}
          >
            {s ? s.name : slug}
          </button>
        );
      })}

      <div className="section-label" style={{ marginTop: 18 }}>Modules</div>
      {visibleTabs.map((t) => (
        <button
          key={t.id}
          className={`tab ${t.id === activeTab ? "active" : ""}`}
          onClick={() => selectTab(t.id)}
        >
          <span>{t.icon}</span> {t.id === "prasad" && role === "admin" ? "Prasad Orders" : t.label}
        </button>
      ))}

      <button className="theme-toggle" onClick={onToggleTheme} title="Toggle light/dark mode">
        <span>{theme === "dark" ? "☀" : "☾"}</span> {theme === "dark" ? "Light mode" : "Dark mode"}
      </button>
      <button className="logout-btn" onClick={onLogout}>
        {role === "admin" ? "Log out" : "Switch role"}
      </button>
    </div>
  );
}
