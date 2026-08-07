import { useState } from "react";

const LANG_TXT = {
  en: { wait: "Current wait time", book: "Book darshan slot", slot: "Next available slot", acc: "Accessibility mode" },
  hi: { wait: "वर्तमान प्रतीक्षा समय", book: "दर्शन स्लॉट बुक करें", slot: "अगला उपलब्ध स्लॉट", acc: "सुगमता मोड" },
  gu: { wait: "વર્તમાન રાહ સમય", book: "દર્શન સ્લોટ બુક કરો", slot: "આગામી ઉપલબ્ધ સ્લોટ", acc: "સુલભતા મોડ" },
};

function TempleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2l2.5 4.5H9.5L12 2z" />
      <path d="M4 21V10.5L12 6.5l8 4V21" />
      <path d="M4 21h16" />
      <path d="M9 21v-6h6v6" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4.5" width="18" height="16" rx="2.5" />
      <path d="M3 9.5h18" />
      <path d="M8 3v3M16 3v3" />
    </svg>
  );
}
function TicketIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8.5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.2a1.7 1.7 0 0 0 0 3.2v1.6a1.7 1.7 0 0 0 0 3.2V17.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.8a1.7 1.7 0 0 0 0-3.2V10.7a1.7 1.7 0 0 0 0-3.2z" />
      <path d="M14 6.5v11" strokeDasharray="2.5 2.5" />
    </svg>
  );
}
function AccessibilityIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="4.5" r="1.6" fill="currentColor" stroke="none" />
      <path d="M5 8.5h14M12 8.5v12M12 12.5l-4.5 6M12 12.5l4.5 6" />
    </svg>
  );
}
function SpinnerIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" className="spin">
      <path d="M12 3a9 9 0 1 0 9 9" />
    </svg>
  );
}

export default function PilgrimAppTab({ site, onIssueToken }) {
  const [lang, setLang] = useState("en");
  const [accessibilityMode, setAccessibilityMode] = useState(false);
  const [status, setStatus] = useState(null); // { ok, message }
  const [booking, setBooking] = useState(false);
  const t = LANG_TXT[lang];
  const nextHour = (new Date().getHours() + 1) % 24;
  const nextPeriod = nextHour >= 12 ? "PM" : "AM";
  const nextHour12 = nextHour % 12 === 0 ? 12 : nextHour % 12;
  const throttled = site.density >= 80;
  const urgency = site.wait_minutes >= 30 ? "high" : site.wait_minutes >= 15 ? "medium" : "low";

  async function handleBook() {
    setBooking(true);
    setStatus(null);
    const result = await onIssueToken();
    if (result?.ok) {
      setStatus({ ok: true, message: `Confirmed! Token ${result.token.code} — slot ${result.token.slot}.` });
    } else {
      setStatus({ ok: false, message: result?.error || "Could not book a slot right now." });
    }
    setBooking(false);
  }

  return (
    <div className="grid grid-2">
      <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="phone">
          <div className="lang-row">
            {["en", "hi", "gu"].map((l) => (
              <div
                key={l}
                className={`lang-btn ${lang === l ? "active" : ""}`}
                onClick={() => setLang(l)}
              >
                {l === "en" ? "EN" : l === "hi" ? "हिं" : "ગુજ"}
              </div>
            ))}
          </div>

          <div className="phone-site-row">
            <div className="phone-site-icon"><TempleIcon /></div>
            <h3>{site.name}</h3>
            <div className="phone-live-badge">
              <span className="phone-live-dot" />
              Live
            </div>
          </div>

          <div className={`phone-stat urgency-${urgency}`}>
            <div className="phone-stat-icon"><ClockIcon /></div>
            <div>
              <div className="phone-stat-label">{t.wait}</div>
              <div className="phone-stat-value">{site.wait_minutes} min</div>
            </div>
          </div>

          <div className="phone-stat">
            <div className="phone-stat-icon"><CalendarIcon /></div>
            <div>
              <div className="phone-stat-label">{t.slot}</div>
              <div className="phone-stat-value" style={{ fontSize: 16 }}>Today, {nextHour12}:00 {nextPeriod}</div>
            </div>
          </div>

          {throttled && (
            <div style={{ fontSize: 12, background: "rgba(209,79,79,0.15)", color: "#f08a8a", padding: 10, borderRadius: 10, marginBottom: 12 }}>
              Bookings paused — gate density above 80%. Please try again shortly.
            </div>
          )}

          <button
            className="btn primary phone-book-btn"
            style={{ width: "100%", marginBottom: 10 }}
            onClick={handleBook}
            disabled={booking || throttled}
          >
            {booking ? <SpinnerIcon /> : <TicketIcon />}
            {booking ? "Booking..." : t.book}
          </button>

          {status && (
            <div
              style={{
                fontSize: 12,
                background: status.ok ? "rgba(79,157,105,0.15)" : "rgba(209,79,79,0.15)",
                color: status.ok ? "#6fc98a" : "#f08a8a",
                padding: 10,
                borderRadius: 10,
                marginBottom: 12,
              }}
            >
              {status.message}
            </div>
          )}

          <div className="phone-divider" />

          <label className="toggle-row">
            <span className="toggle-row-label">
              <AccessibilityIcon />
              {t.acc}
            </span>
            <span
              className={`toggle ${accessibilityMode ? "on" : ""}`}
              onClick={() => setAccessibilityMode((v) => !v)}
              role="switch"
              aria-checked={accessibilityMode}
            >
              <span className="toggle-knob" />
            </span>
          </label>

          {accessibilityMode && (
            <div style={{ marginTop: 10, fontSize: 12, background: "rgba(79,157,105,0.15)", color: "#6fc98a", padding: 10, borderRadius: 10 }}>
              Priority lane + wheelchair assistance activated. Volunteer will meet you at the VIP plaza gate.
            </div>
          )}

          <div className="phone-home-indicator" />
        </div>
      </div>
      <div className="card">
        <div className="stat-label" style={{ marginBottom: 10 }}>Pilgrim engagement channels</div>
        <ul style={{ color: "var(--text-dim)", fontSize: 13, paddingLeft: 18 }}>
          <li>Multilingual app + kiosk (English, Hindi, Gujarati)</li>
          <li>SMS / WhatsApp alerts for non-smartphone users</li>
          <li>Live darshan wait times and temple timings</li>
          <li>Facility map: restrooms, water points, help desks</li>
          <li>Priority queue for elderly, pregnant and differently-abled pilgrims</li>
          <li>One-tap emergency contact button</li>
        </ul>
        <div className="stat-label" style={{ marginTop: 14 }}>Current density (feeds the app's wait estimate)</div>
        <div className="stat-value">{Math.round(site.density)}%</div>
      </div>
    </div>
  );
}
