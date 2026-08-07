import { useEffect, useState } from "react";
import { api } from "../api";

const STATUS_FLOW = ["confirmed", "packed", "shipped", "delivered"];

function nextStatus(current) {
  const idx = STATUS_FLOW.indexOf(current);
  return idx >= 0 && idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : null;
}

export default function AdminPrasadOrders({ site, activeSlug, adminToken }) {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  function refresh() {
    api.listPrasadOrders(activeSlug).then(setOrders).catch((e) => setError(e.message));
  }

  useEffect(() => {
    setError("");
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSlug]);

  async function advanceStatus(order) {
    const next = nextStatus(order.status);
    if (!next) return;
    setUpdatingId(order.id);
    try {
      await api.updatePrasadOrderStatus(order.id, next, adminToken);
      refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setUpdatingId(null);
    }
  }

  async function markPaymentReceived(order) {
    setUpdatingId(`pay-${order.id}`);
    try {
      await api.updatePrasadPaymentStatus(order.id, "paid", adminToken);
      refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setUpdatingId(null);
    }
  }

  const totals = orders.reduce(
    (acc, o) => {
      acc.revenue += o.total_inr;
      acc.pending += o.payment_status === "pending" ? 1 : 0;
      acc.unfulfilled += o.status !== "delivered" ? 1 : 0;
      return acc;
    },
    { revenue: 0, pending: 0, unfulfilled: 0 }
  );

  return (
    <>
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="stat-label" style={{ marginBottom: 6 }}>Payment verification</div>
        <p style={{ color: "var(--text-dim)", fontSize: 13, margin: 0 }}>
          UPI payments go through your real QR code outside this system — there's no automatic gateway
          callback to confirm them. Check your UPI app for the matching transaction before clicking
          "Mark payment received." COD orders stay pending until cash is collected at handover.
        </p>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="stat-label">Orders for {site?.name}</div>
          <div className="stat-value">{orders.length}</div>
        </div>
        <div className="card">
          <div className="stat-label">Total revenue</div>
          <div className="stat-value">₹{totals.revenue}</div>
        </div>
        <div className="card">
          <div className="stat-label">Payment pending (COD)</div>
          <div className="stat-value">{totals.pending}</div>
        </div>
        <div className="card">
          <div className="stat-label">Unfulfilled orders</div>
          <div className="stat-value">{totals.unfulfilled}</div>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="card">
        <div className="stat-label" style={{ marginBottom: 10 }}>Order fulfillment queue</div>
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Recipient</th>
              <th>Items</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Delivery status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr><td colSpan={7} style={{ color: "var(--text-dim)" }}>No orders placed yet for this site.</td></tr>
            )}
            {orders.map((o) => {
              const next = nextStatus(o.status);
              return (
                <tr key={o.id}>
                  <td>{o.order_code}</td>
                  <td style={{ fontSize: 12 }}>
                    <div>{o.recipient_name}</div>
                    <div style={{ color: "var(--text-dim)" }}>{o.phone}</div>
                    <div style={{ color: "var(--text-dim)", maxWidth: 200 }}>{o.delivery_address}</div>
                  </td>
                  <td style={{ fontSize: 12 }}>
                    {o.items.map((it) => `${it.item_name} ×${it.quantity}`).join(", ")}
                  </td>
                  <td>₹{o.total_inr}</td>
                  <td>
                    <div>
                      <span className={`badge ${o.payment_status === "paid" ? "normal" : "watch"}`}>
                        {o.payment_method === "upi" ? "UPI" : "COD"} · {o.payment_status}
                      </span>
                    </div>
                    {o.payment_status === "pending" && (
                      <button
                        className="btn"
                        style={{ padding: "4px 8px", fontSize: 11, marginTop: 6 }}
                        disabled={updatingId === `pay-${o.id}`}
                        onClick={() => markPaymentReceived(o)}
                      >
                        {updatingId === `pay-${o.id}` ? "Checking..." : "Mark payment received"}
                      </button>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${o.status === "delivered" ? "normal" : "watch"}`}>{o.status}</span>
                  </td>
                  <td>
                    {next ? (
                      <button
                        className="btn"
                        style={{ padding: "6px 10px", fontSize: 12 }}
                        disabled={updatingId === o.id}
                        onClick={() => advanceStatus(o)}
                      >
                        {updatingId === o.id ? "Updating..." : `Mark ${next}`}
                      </button>
                    ) : (
                      <span style={{ color: "var(--green)", fontSize: 12 }}>✓ Complete</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
