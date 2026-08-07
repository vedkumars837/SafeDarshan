import { useEffect, useState } from "react";
import { api } from "../api";

export default function PrasadTab({ site, activeSlug }) {
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedItemId, setSelectedItemId] = useState("");
  const [selectedQty, setSelectedQty] = useState(1);
  const [cart, setCart] = useState([]); // [{ id, name, price_inr, quantity }]
  const [form, setForm] = useState({ recipient_name: "", phone: "", delivery_address: "", payment_method: "cod" });
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.listPrasadItems().then((data) => {
      setItems(data);
      setSelectedItemId(data[0]?.id || "");
    });
  }, []);

  useEffect(() => {
    setCart([]);
    setStatus("");
    api.listPrasadOrders(activeSlug).then(setOrders).catch(() => {});
  }, [activeSlug]);

  const selectedCatalogItem = items.find((i) => i.id === selectedItemId);
  const cartTotal = cart.reduce((sum, line) => sum + line.price_inr * line.quantity, 0);
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);

  function addToCart() {
    if (!selectedCatalogItem) return;
    setCart((prev) => {
      const existing = prev.find((l) => l.id === selectedCatalogItem.id);
      if (existing) {
        return prev.map((l) =>
          l.id === selectedCatalogItem.id
            ? { ...l, quantity: Math.min(20, l.quantity + selectedQty) }
            : l
        );
      }
      return [...prev, { ...selectedCatalogItem, quantity: selectedQty }];
    });
    setSelectedQty(1);
    setStatus("");
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((l) => l.id !== id));
  }

  function updateCartQty(id, qty) {
    setCart((prev) => prev.map((l) => (l.id === id ? { ...l, quantity: qty } : l)));
  }

  function updateForm(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (cart.length === 0) {
      setStatus("Add at least one item to your cart before checking out.");
      return;
    }

    const name = form.recipient_name.trim();
    const phone = form.phone.trim().replace(/[\s-]/g, "");
    const address = form.delivery_address.trim();

    if (name.length < 3 || !/^[A-Za-z][A-Za-z\s.'-]*$/.test(name)) {
      setStatus("Enter a valid recipient name (letters only, at least 3 characters).");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setStatus("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (address.length < 15 || !/\d/.test(address)) {
      setStatus("Enter a complete delivery address with street, city and pincode.");
      return;
    }

    setSubmitting(true);
    try {
      const order = await api.createPrasadOrder({
        site_slug: activeSlug,
        items: cart.map((l) => ({ item: l.id, quantity: l.quantity })),
        recipient_name: name,
        phone,
        delivery_address: address,
        payment_method: form.payment_method,
      });
      setStatus(
        form.payment_method === "upi"
          ? `Order ${order.order_code} placed — ₹${order.total_inr} via UPI. Payment is pending verification; please wait for confirmation before the prasad is handed over.`
          : `Order ${order.order_code} confirmed — ₹${order.total_inr} payable in cash on delivery.`
      );
      setOrders((prev) => [order, ...prev]);
      setCart([]);
      setForm({ recipient_name: "", phone: "", delivery_address: "", payment_method: "cod" });
    } catch (err) {
      setStatus(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="stat-label" style={{ marginBottom: 6 }}>Why prasad delivery matters</div>
        <p style={{ color: "var(--text-dim)", fontSize: 13, margin: 0 }}>
          Prasad counters are a major crowd chokepoint after darshan — the {site?.name || "temple"} Prasad Counter
          camera is already flagged in Surveillance & IoT. Letting pilgrims pre-book prasad for home delivery
          removes that queue entirely for anyone who opts in.
        </p>
      </div>

      <div className="grid grid-2" style={{ marginBottom: 16 }}>
        <div className="card">
          <div className="stat-label" style={{ marginBottom: 10 }}>Add prasad to your cart</div>
          <label style={{ fontSize: 12, color: "var(--text-dim)" }}>Item</label>
          <select value={selectedItemId} onChange={(e) => setSelectedItemId(e.target.value)} style={inputStyle}>
            {items.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name} — ₹{i.price_inr}
              </option>
            ))}
          </select>
          {selectedCatalogItem && (
            <p style={{ color: "var(--text-dim)", fontSize: 12, marginTop: -6, marginBottom: 12 }}>
              {selectedCatalogItem.description}
            </p>
          )}

          <label style={{ fontSize: 12, color: "var(--text-dim)" }}>Quantity</label>
          <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
            <input
              type="number"
              min={1}
              max={20}
              value={selectedQty}
              onChange={(e) => setSelectedQty(Math.max(1, Math.min(20, Number(e.target.value))))}
              style={{ ...inputStyle, marginBottom: 0, flex: 1 }}
            />
            <button type="button" className="btn primary" onClick={addToCart} style={{ whiteSpace: "nowrap" }}>
              Add to cart
            </button>
          </div>
        </div>

        <div className="card">
          <div className="stat-label" style={{ marginBottom: 10 }}>
            Your cart {cartCount > 0 && `(${cartCount} item${cartCount > 1 ? "s" : ""})`}
          </div>
          {cart.length === 0 && (
            <p style={{ color: "var(--text-dim)", fontSize: 13 }}>Your cart is empty — add items from the left.</p>
          )}
          {cart.map((line) => (
            <div
              key={line.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "8px 0",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13 }}>{line.name}</div>
                <div style={{ fontSize: 12, color: "var(--text-dim)" }}>₹{line.price_inr} each</div>
              </div>
              <input
                type="number"
                min={1}
                max={20}
                value={line.quantity}
                onChange={(e) => updateCartQty(line.id, Math.max(1, Math.min(20, Number(e.target.value))))}
                style={{ ...inputStyle, width: 56, margin: 0, textAlign: "center", padding: "6px 4px" }}
              />
              <div style={{ width: 70, textAlign: "right", fontSize: 13, fontWeight: 600 }}>
                ₹{line.price_inr * line.quantity}
              </div>
              <button
                type="button"
                onClick={() => removeFromCart(line.id)}
                style={{ background: "none", border: "none", color: "var(--red)", cursor: "pointer", fontSize: 16, marginLeft: 10 }}
                title="Remove"
              >
                ✕
              </button>
            </div>
          ))}
          {cart.length > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontSize: 15, fontWeight: 700 }}>
              <span>Total</span>
              <span>₹{cartTotal}</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="stat-label" style={{ marginBottom: 10 }}>Delivery details &amp; checkout</div>
          <form onSubmit={handleSubmit}>
            <label style={{ fontSize: 12, color: "var(--text-dim)" }}>Recipient name</label>
            <input
              value={form.recipient_name}
              onChange={(e) => updateForm("recipient_name", e.target.value)}
              placeholder="Full name"
              style={inputStyle}
            />

            <label style={{ fontSize: 12, color: "var(--text-dim)" }}>Phone number</label>
            <input
              value={form.phone}
              onChange={(e) => updateForm("phone", e.target.value)}
              placeholder="10-digit mobile number"
              style={inputStyle}
            />

            <label style={{ fontSize: 12, color: "var(--text-dim)" }}>Delivery address</label>
            <textarea
              value={form.delivery_address}
              onChange={(e) => updateForm("delivery_address", e.target.value)}
              placeholder="Full address with pincode"
              rows={3}
              style={{ ...inputStyle, resize: "vertical" }}
            />

            <label style={{ fontSize: 12, color: "var(--text-dim)" }}>Payment method</label>
            <div className="pay-method-row" style={{ display: "flex", gap: 10, marginBottom: 4 }}>
              <label className={`pay-option ${form.payment_method === "cod" ? "active" : ""}`}>
                <input
                  type="radio"
                  name="payment_method"
                  value="cod"
                  checked={form.payment_method === "cod"}
                  onChange={() => updateForm("payment_method", "cod")}
                />
                Cash on delivery
              </label>
              <label className={`pay-option ${form.payment_method === "upi" ? "active" : ""}`}>
                <input
                  type="radio"
                  name="payment_method"
                  value="upi"
                  checked={form.payment_method === "upi"}
                  onChange={() => updateForm("payment_method", "upi")}
                />
                Pay via UPI
              </label>
            </div>
            {form.payment_method === "upi" && (
              <div style={{ marginTop: 2, marginBottom: 14, textAlign: "center" }}>
                <div style={{ background: "var(--panel-2)", border: "1px solid var(--border)", borderRadius: 10, padding: 14, display: "inline-block" }}>
                  <img
                    src="/upi-qr.jpeg"
                    alt="Scan to pay via UPI"
                    style={{ width: 180, height: "auto", borderRadius: 8, display: "block", margin: "0 auto" }}
                  />
                  <div style={{ fontSize: 13, color: "var(--text)", marginTop: 8, fontWeight: 600 }}>
                    Scan to pay ₹{cartTotal || 0}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-dim)" }}>9981070107@ptaxis</div>
                </div>
                <p style={{ color: "var(--text-dim)", fontSize: 12, marginTop: 8 }}>
                  Complete the UPI payment, then submit the order below. Prasad is handed over once payment is confirmed.
                </p>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14 }}>
              <div className="stat-label">
                Cart total: <span style={{ color: "var(--text)", fontSize: 16, fontWeight: 700 }}>₹{cartTotal}</span>
              </div>
              <button className="btn primary" type="submit" disabled={submitting}>
                {submitting ? "Placing order..." : "Book & ship prasad"}
              </button>
            </div>
          </form>
          {status && (
            <p style={{ color: status.startsWith("Order ") ? "var(--green)" : "var(--red)", fontSize: 13, marginTop: 10 }}>
              {status}
            </p>
          )}
        </div>

        <div className="card">
          <div className="stat-label" style={{ marginBottom: 10 }}>Recent orders for {site?.name}</div>
          <table>
            <thead>
              <tr><th>Order</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr>
            </thead>
            <tbody>
              {orders.length === 0 && (
                <tr><td colSpan={5} style={{ color: "var(--text-dim)" }}>No orders yet</td></tr>
              )}
              {orders.slice(0, 8).map((o) => (
                <tr key={o.id}>
                  <td>{o.order_code}</td>
                  <td style={{ fontSize: 12 }}>
                    {o.items.map((it) => `${it.item_name} ×${it.quantity}`).join(", ")}
                  </td>
                  <td>₹{o.total_inr}</td>
                  <td>
                    <span className={`badge ${o.payment_status === "paid" ? "normal" : "watch"}`}>
                      {o.payment_method === "upi" ? "UPI" : "COD"} · {o.payment_status}
                    </span>
                  </td>
                  <td><span className="badge normal">{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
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
