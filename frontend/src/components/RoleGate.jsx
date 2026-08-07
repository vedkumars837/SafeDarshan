import { useState } from "react";
import { api } from "../api";

export default function RoleGate({ onEnterAsUser, onEnterAsAdmin, theme, onToggleTheme }) {
  const [showLogin, setShowLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token } = await api.login(username.trim(), password);
      onEnterAsAdmin(token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rolegate">
      <button
        className="theme-toggle"
        onClick={onToggleTheme}
        title="Toggle light/dark mode"
        style={{ position: "fixed", top: 20, right: 20 }}
      >
        <span>{theme === "dark" ? "☀" : "☾"}</span> {theme === "dark" ? "Light" : "Dark"}
      </button>
      <div className="rolegate-card">
        <div className="brand-mark" style={{ width: 48, height: 48, fontSize: 18, margin: "0 auto 16px" }}>SD</div>
        <h1 style={{ textAlign: "center", margin: "0 0 4px" }}>SafeDarshan</h1>
        <p style={{ textAlign: "center", color: "var(--text-dim)", fontSize: 13, marginTop: 0, marginBottom: 24 }}>
          Crowd command center for Somnath, Dwarka, Ambaji &amp; Pavagadh
        </p>

        {!showLogin ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <button className="btn primary" style={{ padding: "12px 0", fontSize: 14 }} onClick={onEnterAsUser}>
              Continue as Pilgrim
            </button>
            <button className="btn" style={{ padding: "12px 0", fontSize: 14 }} onClick={() => setShowLogin(true)}>
              Login as Admin
            </button>
            <p style={{ color: "var(--text-dim)", fontSize: 12, textAlign: "center", marginTop: 4 }}>
              Pilgrims get direct access to booking, prasad delivery, accessibility and safety tools —
              no login needed. Admin access requires staff credentials.
            </p>
          </div>
        ) : (
          <form onSubmit={handleLogin}>
            <label style={{ fontSize: 12, color: "var(--text-dim)" }}>Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              style={inputStyle}
            />
            <label style={{ fontSize: 12, color: "var(--text-dim)" }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
            />
            {error && <p style={{ color: "var(--red)", fontSize: 13, marginTop: -4, marginBottom: 12 }}>{error}</p>}
            <div style={{ display: "flex", gap: 10 }}>
              <button type="button" className="btn" style={{ flex: 1 }} onClick={() => { setShowLogin(false); setError(""); }}>
                Back
              </button>
              <button type="submit" className="btn primary" style={{ flex: 1 }} disabled={loading}>
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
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
  marginBottom: 14,
  fontFamily: "inherit",
};
