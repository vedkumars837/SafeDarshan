export default function QueueTab({ site, tokens, onIssueToken }) {
  const throttled = site.density >= 80;

  return (
    <div className="grid grid-2">
      <div className="card">
        <div className="stat-label" style={{ marginBottom: 10 }}>Staff-assisted token issuance</div>
        {throttled && <div className="badge alert" style={{ marginBottom: 10 }}>Auto-throttled — density above 80%</div>}
        <p style={{ color: "var(--text-dim)", fontSize: 13 }}>
          For staff operating a kiosk, or issuing a slot to a pilgrim without a smartphone. Devotees with phones
          book directly in My Darshan instead — both write to the same queue below.
        </p>
        <button className="btn primary" disabled={throttled} onClick={onIssueToken}>
          Issue token at kiosk
        </button>
        <div className="stat-label" style={{ marginTop: 18 }}>Queue length</div>
        <div className="stat-value">
          {tokens.length} <span style={{ fontSize: 14, color: "var(--text-dim)", fontWeight: 500 }}>pilgrims waiting</span>
        </div>
      </div>
      <div className="card">
        <div className="stat-label" style={{ marginBottom: 10 }}>Active token list (all sources)</div>
        <table>
          <thead>
            <tr><th>Token</th><th>Slot</th><th>Status</th></tr>
          </thead>
          <tbody>
            {tokens.length === 0 && (
              <tr><td colSpan={3} style={{ color: "var(--text-dim)" }}>No tokens issued yet</td></tr>
            )}
            {tokens.slice(0, 8).map((t) => (
              <tr key={t.id}>
                <td>{t.code}</td>
                <td>{t.slot}</td>
                <td><span className="badge normal">Confirmed</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
