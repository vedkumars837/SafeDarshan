import { useState, useEffect } from "react";
import { MOCK } from "../api";

const FALLBACK_ZONES = ["Main Entry Gate", "Sanctum Approach", "Parking Area", "East Exit"];

function randomCode(prefix) {
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}

export default function AccessibilityTab({ onCreateAlert, alerts, activeSlug }) {
  const zones = (MOCK.camerasBySite[activeSlug] || []).map((c) => c.name);
  const zoneOptions = zones.length > 0 ? zones : FALLBACK_ZONES;

  const [childId, setChildId] = useState("");
  const [childStatus, setChildStatus] = useState(null);

  const [buggyZone, setBuggyZone] = useState(zoneOptions[0]);
  const [buggyPhone, setBuggyPhone] = useState("");
  const [buggyStatus, setBuggyStatus] = useState(null);
  const [buggySubmitting, setBuggySubmitting] = useState(false);

  const [sosZone, setSosZone] = useState(zoneOptions[0]);
  const [sosConfirming, setSosConfirming] = useState(false);
  const [sosStatus, setSosStatus] = useState(null);
  const [sosSubmitting, setSosSubmitting] = useState(false);

  useEffect(() => {
    setBuggyZone(zoneOptions[0]);
    setSosZone(zoneOptions[0]);
    setSosConfirming(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSlug]);

  async function requestEBuggy() {
    const phone = buggyPhone.trim().replace(/[\s-]/g, "");
    if (phone && !/^[6-9]\d{9}$/.test(phone)) {
      setBuggyStatus({ type: "error", message: "Enter a valid 10-digit mobile number, or leave it blank." });
      return;
    }
    setBuggySubmitting(true);
    const code = randomCode("EB");
    const phoneNote = phone ? ` Driver will call ${phone}.` : "";
    await onCreateAlert(
      "normal",
      `E-buggy requested (${code}) — pickup at ${buggyZone}, priority pilgrim transport to entrance.${phoneNote}`
    );
    setBuggyStatus({ type: "success", message: `Request ${code} confirmed — e-buggy dispatched to ${buggyZone}, ETA ~5 minutes.` });
    setBuggySubmitting(false);
  }

  async function confirmSOS() {
    setSosSubmitting(true);
    const code = randomCode("SOS");
    await onCreateAlert(
      "alert",
      `Women's safety SOS (${code}) triggered at ${sosZone} — nearest marshal dispatched.`
    );
    setSosStatus({ type: "success", message: `${code} sent. A marshal has been dispatched to ${sosZone}.` });
    setSosSubmitting(false);
    setSosConfirming(false);
  }

  async function reportLostChild() {
    const id = childId.trim().toUpperCase();
    if (!id) {
      setChildStatus({ type: "error", message: "Enter the wristband ID printed on the child's tag first." });
      return;
    }
    if (!/^CW-\d{3,6}$/.test(id)) {
      setChildStatus({
        type: "error",
        message: "That doesn't look like a valid wristband ID. Format: CW- followed by 3–6 digits, e.g. CW-4821.",
      });
      return;
    }
    await onCreateAlert(
      "watch",
      `Lost child reported — wristband ${id}. Nearest help desk notified, parent alert sent to registered number.`
    );
    setChildStatus({ type: "success", message: `Report sent for wristband ${id}. Help desk and parent notified.` });
    setChildId("");
  }

  const relevantAlerts = alerts.filter((a) =>
    /SOS|lost child|e-buggy/i.test(a.message)
  );

  return (
    <>
      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="stat-label" style={{ marginBottom: 6 }}>Elderly &amp; differently-abled pilgrims</div>
          <p style={{ color: "var(--text-dim)", fontSize: 13 }}>
            Priority darshan lane, wheelchair access and e-buggy transport from parking to the main gate.
          </p>

          <label style={{ fontSize: 12, color: "var(--text-dim)" }}>Your current location</label>
          <select value={buggyZone} onChange={(e) => setBuggyZone(e.target.value)} style={selectStyle}>
            {zoneOptions.map((z) => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>

          <label style={{ fontSize: 12, color: "var(--text-dim)" }}>Contact number (optional — driver will call)</label>
          <input
            value={buggyPhone}
            onChange={(e) => setBuggyPhone(e.target.value)}
            placeholder="10-digit mobile number"
            style={inputStyle}
          />

          <button className="btn primary" onClick={requestEBuggy} disabled={buggySubmitting}>
            {buggySubmitting ? "Requesting..." : "Request e-buggy pickup"}
          </button>
          {buggyStatus && (
            <p style={{ color: buggyStatus.type === "success" ? "var(--green)" : "var(--red)", fontSize: 13, marginTop: 10 }}>
              {buggyStatus.message}
            </p>
          )}

          <ul style={{ color: "var(--text-dim)", fontSize: 13, paddingLeft: 18, marginTop: 12 }}>
            <li>Dedicated priority queue, no wait in the main line</li>
            <li>Rest points with seating marked every ~150m on the app map</li>
            <li>Audio queue-status announcements for visually impaired pilgrims</li>
          </ul>
        </div>

        <div className="card">
          <div className="stat-label" style={{ marginBottom: 6 }}>Women's safety</div>
          <p style={{ color: "var(--text-dim)", fontSize: 13 }}>
            One-tap SOS shares your selected location with a dedicated women's safety marshal team — separate from the general emergency line.
          </p>

          <label style={{ fontSize: 12, color: "var(--text-dim)" }}>Your current location</label>
          <select
            value={sosZone}
            onChange={(e) => setSosZone(e.target.value)}
            style={selectStyle}
            disabled={sosConfirming}
          >
            {zoneOptions.map((z) => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>

          {!sosConfirming ? (
            <button className="btn danger" onClick={() => setSosConfirming(true)}>Trigger SOS</button>
          ) : (
            <div style={{ background: "rgba(209,79,79,0.12)", border: "1px solid var(--red)", borderRadius: 8, padding: 12 }}>
              <p style={{ fontSize: 13, margin: "0 0 10px", color: "var(--text)" }}>
                Confirm SOS at <strong>{sosZone}</strong>? A marshal will be dispatched immediately.
              </p>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn" style={{ flex: 1 }} onClick={() => setSosConfirming(false)} disabled={sosSubmitting}>
                  Cancel
                </button>
                <button className="btn danger" style={{ flex: 1 }} onClick={confirmSOS} disabled={sosSubmitting}>
                  {sosSubmitting ? "Sending..." : "Confirm SOS"}
                </button>
              </div>
            </div>
          )}
          {sosStatus && (
            <p style={{ color: "var(--green)", fontSize: 13, marginTop: 10 }}>{sosStatus.message}</p>
          )}

          <ul style={{ color: "var(--text-dim)", fontSize: 13, paddingLeft: 18, marginTop: 12 }}>
            <li>Optional women-only darshan lane during peak hours</li>
            <li>Well-lit, camera-monitored pathways flagged on the crowd map</li>
            <li>Dedicated feeding/rest rooms for mothers with infants</li>
          </ul>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="stat-label" style={{ marginBottom: 6 }}>Child safety — wristband lookup</div>
          <p style={{ color: "var(--text-dim)", fontSize: 13 }}>
            Every child is given a printed QR/ID wristband linked to a parent's phone number at entry.
            Any volunteer can scan it to instantly notify the parent and nearest help desk.
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <input
              value={childId}
              onChange={(e) => setChildId(e.target.value)}
              placeholder="Wristband ID, e.g. CW-4821"
              style={{ ...inputStyle, marginBottom: 0 }}
            />
            <button className="btn danger" onClick={reportLostChild}>Report lost child</button>
          </div>
          {childStatus && (
            <p style={{ color: childStatus.type === "success" ? "var(--green)" : "var(--red)", fontSize: 13, marginTop: 10 }}>
              {childStatus.message}
            </p>
          )}
        </div>

        <div className="card">
          <div className="stat-label" style={{ marginBottom: 10 }}>Recent accessibility &amp; safety alerts</div>
          <div className="alert-log">
            {relevantAlerts.length === 0 && (
              <div style={{ color: "var(--text-dim)", fontSize: 13 }}>No accessibility or safety alerts yet.</div>
            )}
            {relevantAlerts.map((a) => (
              <div className="alert-item" key={a.id}>
                <span className={`badge ${a.level}`}>
                  {a.level === "normal" ? "Info" : a.level === "watch" ? "Watch" : "Critical"}
                </span>
                <span>{a.message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  background: "var(--panel-2)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  padding: "9px 12px",
  color: "var(--text)",
  fontSize: 13,
  marginTop: 4,
  marginBottom: 12,
  fontFamily: "inherit",
};

const selectStyle = { ...inputStyle };
