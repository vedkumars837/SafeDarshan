import Gauge from "./Gauge";
import Sparkline from "./Sparkline";

function statusFromDensity(d) {
  if (d >= 80) return { label: "Alert", cls: "alert" };
  if (d >= 60) return { label: "Watch", cls: "watch" };
  return { label: "Normal", cls: "normal" };
}

export default function OverviewTab({ site, forecast, tokens, alerts }) {
  const d = Math.round(site.density);
  const st = statusFromDensity(d);
  const openAlerts = alerts.filter((a) => a.level !== "normal").length;

  return (
    <>
      <div className="grid grid-4" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="stat-label">Today's footfall</div>
          <div className="stat-value">{site.today_footfall.toLocaleString()}</div>
          <div className="stat-sub flat">of ~{site.capacity.toLocaleString()}/day capacity</div>
        </div>
        <div className="card">
          <div className="stat-label">Avg wait time</div>
          <div className="stat-value">{site.wait_minutes} min</div>
          <div className={`stat-sub ${d > 70 ? "up" : "down"}`}>{d > 70 ? "▲ rising" : "▼ stable"}</div>
        </div>
        <div className="card">
          <div className="stat-label">Active tokens queued</div>
          <div className="stat-value">{tokens.length}</div>
          <div className="stat-sub flat">Smart queue module</div>
        </div>
        <div className="card">
          <div className="stat-label">Open alerts</div>
          <div className="stat-value">{openAlerts}</div>
          <div className="stat-sub flat">See emergency tab</div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="stat-label" style={{ marginBottom: 10 }}>Live gate density</div>
          <div className="gauge-wrap">
            <Gauge value={d} />
            <div>
              <span className={`badge ${st.cls}`}>{st.label}</span>
              <p style={{ color: "var(--text-dim)", fontSize: 13, marginTop: 10, maxWidth: 220 }}>
                {d >= 80
                  ? "Density critical — auto-throttling new tokens and alerting ground staff."
                  : d >= 60
                  ? "Density elevated — forecasting model watching for surge."
                  : "Density normal — flow is smooth."}
              </p>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="stat-label" style={{ marginBottom: 10 }}>24-hour crowd forecast (AI/ML model)</div>
          <Sparkline points={forecast} />
        </div>
      </div>
    </>
  );
}
