import { colorFor } from "./Gauge";

export default function TrafficTab({ lots }) {
  return (
    <div className="grid grid-2">
      <div className="card">
        <div className="stat-label" style={{ marginBottom: 12 }}>Parking lot occupancy (GIS-guided)</div>
        {lots.map((l) => (
          <div key={l.name} style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
              <span>{l.name}</span>
              <span style={{ color: "var(--text-dim)" }}>{l.fill}% full</span>
            </div>
            <div className="lot-bar-track">
              <div className="lot-bar-fill" style={{ width: `${l.fill}%`, background: colorFor(l.fill) }} />
            </div>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="stat-label" style={{ marginBottom: 10 }}>Shuttle / park-and-ride ETA</div>
        <table>
          <thead><tr><th>Route</th><th>Next arrival</th><th>Load</th></tr></thead>
          <tbody>
            <tr><td>Lot A ↔ Main Gate</td><td>4 min</td><td><span className="badge watch">High</span></td></tr>
            <tr><td>Lot B ↔ Main Gate</td><td>7 min</td><td><span className="badge normal">Normal</span></td></tr>
            <tr><td>Overflow ↔ Main Gate</td><td>12 min</td><td><span className="badge normal">Normal</span></td></tr>
          </tbody>
        </table>
        <div className="stat-label" style={{ marginTop: 16 }}>Dynamic signage</div>
        <p style={{ color: "var(--text-dim)", fontSize: 13 }}>
          Approach-road boards currently redirecting inbound vehicles to Lot C — Lot A nearing capacity.
        </p>
      </div>
    </div>
  );
}
