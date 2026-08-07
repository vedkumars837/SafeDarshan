import { useState } from "react";

// Camera counts scale with the site's live (simulated) density feed, so this
// screen moves in sync with the Overview gauge rather than running its own
// separate fake number. 60% density is used as the reference point since
// every site's baseline density sits in the low-to-mid 60s.
function computeLiveCamera(camera, density) {
  const multiplier = density / 60;
  const count = Math.max(0, Math.round(camera.count * multiplier));
  let status = "normal";
  if (count >= 850) status = "alert";
  else if (count >= 550) status = "watch";
  return { ...camera, count, status };
}

export default function IotTab({ cameras, site, onCreateAlert }) {
  const [loggedCams, setLoggedCams] = useState({}); // { [cameraName]: true }
  const [loggingCam, setLoggingCam] = useState(null);

  const liveCameras = cameras.map((c) => computeLiveCamera(c, site?.density ?? 60));

  async function logIncident(cam) {
    setLoggingCam(cam.name);
    await onCreateAlert(
      "alert",
      `${cam.name}: crowd density alert — ${cam.count} people detected, exceeds safe capacity for this zone.`
    );
    setLoggedCams((prev) => ({ ...prev, [cam.name]: true }));
    setLoggingCam(null);
  }

  return (
    <>
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="stat-label" style={{ marginBottom: 6 }}>IoT sensor network</div>
        <p style={{ color: "var(--text-dim)", fontSize: 13, margin: 0 }}>
          CCTV + AI vision (YOLOv8) cross-checked against IR beam counters and drone sweeps during peak events.
          Counts below scale with this site's live density feed.
        </p>
      </div>
      <div className="cam-grid">
        {liveCameras.map((c) => (
          <div className="cam-card" key={c.name}>
            <div className="cam-feed">Live feed</div>
            <div className="cam-info">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong style={{ fontSize: 13 }}>{c.name}</strong>
                <span className={`badge ${c.status}`}>
                  {c.status === "normal" ? "Normal" : c.status === "watch" ? "Watch" : "Alert"}
                </span>
              </div>
              <div style={{ color: "var(--text-dim)", fontSize: 12, marginTop: 6 }}>
                {c.count} people detected
              </div>
              {c.status === "alert" && (
                loggedCams[c.name] ? (
                  <div style={{ color: "var(--green)", fontSize: 12, marginTop: 8 }}>✓ Incident logged</div>
                ) : (
                  <button
                    className="btn danger"
                    style={{ padding: "5px 10px", fontSize: 11, marginTop: 8, width: "100%" }}
                    onClick={() => logIncident(c)}
                    disabled={loggingCam === c.name}
                  >
                    {loggingCam === c.name ? "Logging..." : "Log incident"}
                  </button>
                )
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
