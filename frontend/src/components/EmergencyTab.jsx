export default function EmergencyTab({ alerts, onSimulatePanic }) {
  return (
    <div className="grid grid-2">
      <div className="card">
        <div className="stat-label" style={{ marginBottom: 10 }}>Panic / compression detection</div>
        <p style={{ color: "var(--text-dim)", fontSize: 13 }}>
          Simulate a stampede-risk trigger from pressure/compression sensors at the sanctum approach.
        </p>
        <button className="btn danger" onClick={onSimulatePanic}>
          Simulate crowd-compression alert
        </button>
        <div className="stat-label" style={{ marginTop: 18 }}>SOP on trigger</div>
        <ul style={{ color: "var(--text-dim)", fontSize: 13, paddingLeft: 18, margin: "8px 0 0" }}>
          <li>Auto-open relief gate 4</li>
          <li>Dispatch 10 medics + volunteers to zone</li>
          <li>Pause new digital tokens for 15 min</li>
          <li>Notify state police control room</li>
        </ul>
      </div>
      <div className="card">
        <div className="stat-label" style={{ marginBottom: 10 }}>Alert log</div>
        <div className="alert-log">
          {alerts.length === 0 && <div style={{ color: "var(--text-dim)", fontSize: 13 }}>No alerts yet</div>}
          {alerts.map((a) => (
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
  );
}
