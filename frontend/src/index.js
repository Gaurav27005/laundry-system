import React, { useState, useEffect, useCallback } from "react";
import ReactDOM from "react-dom/client";

const API = "http://localhost:3001";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const STATUS_COLORS = {
  RECEIVED: { bg: "#EEF2FF", color: "#4338CA", border: "#C7D2FE" },
  PROCESSING: { bg: "#FFF7ED", color: "#C2410C", border: "#FED7AA" },
  READY: { bg: "#F0FDF4", color: "#15803D", border: "#BBF7D0" },
  DELIVERED: { bg: "#F8FAFC", color: "#475569", border: "#CBD5E1" },
};
const STATUS_ICONS = { RECEIVED: "📥", PROCESSING: "🔄", READY: "✅", DELIVERED: "🚚" };
const VALID_STATUSES = ["RECEIVED", "PROCESSING", "READY", "DELIVERED"];

async function api(path, opts = {}) {
  const res = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...opts,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

// ─── Styles object ────────────────────────────────────────────────────────────
const S = {
  shell: { minHeight: "100vh", background: "#F0F4F8", display: "flex", flexDirection: "column" },
  nav: {
    background: "#1E3A5F", color: "#fff", padding: "0 24px", height: 56,
    display: "flex", alignItems: "center", justifyContent: "space-between",
    boxShadow: "0 2px 8px rgba(0,0,0,.18)",
  },
  navBrand: { fontSize: 20, fontWeight: 700, letterSpacing: "-0.5px", display: "flex", alignItems: "center", gap: 10 },
  tabs: {
    background: "#fff", borderBottom: "1px solid #E2E8F0", padding: "0 24px",
    display: "flex", gap: 4,
  },
  tab: {
    padding: "14px 20px", fontSize: 14, fontWeight: 500, cursor: "pointer",
    border: "none", background: "none", color: "#64748B", borderBottom: "2px solid transparent",
    transition: "all 0.15s",
  },
  tabActive: { color: "#1E3A5F", borderBottomColor: "#1E3A5F" },
  content: { padding: "24px", maxWidth: 1100, margin: "0 auto", width: "100%" },
  card: {
    background: "#fff", borderRadius: 12, border: "1px solid #E2E8F0",
    padding: "24px", marginBottom: 16, boxShadow: "0 1px 3px rgba(0,0,0,.04)",
  },
  h2: { fontSize: 18, fontWeight: 700, color: "#1E293B", marginBottom: 4 },
  label: { fontSize: 13, fontWeight: 600, color: "#475569", marginBottom: 6, display: "block" },
  input: {
    width: "100%", padding: "9px 12px", border: "1px solid #CBD5E1",
    borderRadius: 8, fontSize: 14, color: "#1E293B", outline: "none",
    transition: "border 0.15s",
  },
  btnPrimary: {
    background: "#1E3A5F", color: "#fff", border: "none", borderRadius: 8,
    padding: "10px 22px", fontSize: 14, fontWeight: 600, cursor: "pointer",
    transition: "background 0.15s",
  },
  btnSecondary: {
    background: "#F1F5F9", color: "#1E293B", border: "1px solid #CBD5E1",
    borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 500,
    cursor: "pointer",
  },
  btnDanger: {
    background: "#FEE2E2", color: "#991B1B", border: "none",
    borderRadius: 8, padding: "6px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer",
  },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
  grid4: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 },
  statCard: {
    background: "#fff", borderRadius: 12, padding: "20px", border: "1px solid #E2E8F0",
    boxShadow: "0 1px 3px rgba(0,0,0,.04)",
  },
  badge: (s) => ({
    display: "inline-block", padding: "3px 10px", borderRadius: 20, fontSize: 12,
    fontWeight: 700, background: STATUS_COLORS[s]?.bg, color: STATUS_COLORS[s]?.color,
    border: `1px solid ${STATUS_COLORS[s]?.border}`,
  }),
  alert: (type) => ({
    padding: "12px 16px", borderRadius: 8, marginBottom: 16, fontSize: 14,
    background: type === "error" ? "#FEE2E2" : "#DCFCE7",
    color: type === "error" ? "#991B1B" : "#166534",
    border: `1px solid ${type === "error" ? "#FCA5A5" : "#86EFAC"}`,
  }),
};

// ════════════════════════════════════════════════════════════════════════════════
// DASHBOARD TAB
// ════════════════════════════════════════════════════════════════════════════════
function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await api("/dashboard");
      setData(res.dashboard);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  if (loading) return <div style={{ padding: 40, textAlign: "center", color: "#64748B" }}>Loading dashboard...</div>;
  if (!data) return <div style={{ padding: 40, color: "red" }}>Failed to load dashboard.</div>;

  const statCards = [
    { label: "Total Orders", value: data.totalOrders, icon: "📦", color: "#1E3A5F" },
    { label: "Total Revenue", value: `₹${data.totalRevenue.toLocaleString()}`, icon: "💰", color: "#15803D" },
    { label: "Today's Revenue", value: `₹${data.revenueToday.toLocaleString()}`, icon: "📈", color: "#C2410C" },
    { label: "Pending Orders", value: data.pendingOrders, icon: "⏳", color: "#B45309" },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={S.h2}>Dashboard Overview</h2>
        <p style={{ color: "#64748B", fontSize: 14 }}>Real-time snapshot of your store</p>
      </div>

      {/* Stat cards */}
      <div style={S.grid4}>
        {statCards.map((c) => (
          <div key={c.label} style={S.statCard}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>{c.icon}</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: c.color }}>{c.value}</div>
            <div style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>{c.label}</div>
          </div>
        ))}
      </div>

      {/* Status breakdown */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={S.card}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: "#1E293B" }}>Orders by Status</h3>
          {VALID_STATUSES.map((s) => {
            const count = data.ordersPerStatus[s] || 0;
            const pct = data.totalOrders > 0 ? Math.round((count / data.totalOrders) * 100) : 0;
            return (
              <div key={s} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>
                    {STATUS_ICONS[s]} <span style={S.badge(s)}>{s}</span>
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#1E293B" }}>{count}</span>
                </div>
                <div style={{ height: 6, background: "#F1F5F9", borderRadius: 99 }}>
                  <div style={{
                    height: 6, width: `${pct}%`, borderRadius: 99,
                    background: STATUS_COLORS[s]?.color, transition: "width 0.4s",
                  }} />
                </div>
              </div>
            );
          })}
        </div>

        <div style={S.card}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: "#1E293B" }}>Top Garments</h3>
          {data.topGarments.length === 0 && (
            <p style={{ color: "#94A3B8", fontSize: 13 }}>No garment data yet.</p>
          )}
          {data.topGarments.map((g, i) => (
            <div key={g.name} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%", background: "#EEF2FF",
                color: "#4338CA", display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 700,
              }}>{i + 1}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#1E293B", textTransform: "capitalize" }}>{g.name}</div>
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#1E3A5F" }}>{g.count} pcs</div>
            </div>
          ))}
        </div>
      </div>

      <button onClick={load} style={{ ...S.btnSecondary, marginTop: 8 }}>🔄 Refresh</button>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════════
// CREATE ORDER TAB
// ════════════════════════════════════════════════════════════════════════════════
const DEFAULT_GARMENT = { name: "", quantity: 1, priceOverride: "" };
const GARMENT_SUGGESTIONS = ["Shirt", "Pants", "Saree", "Suit", "Jacket", "Kurta", "Dress", "T-Shirt", "Jeans", "Blanket", "Curtain", "Bedsheet"];

function CreateOrder({ onCreated }) {
  const [form, setForm] = useState({ customerName: "", phone: "" });
  const [garments, setGarments] = useState([{ ...DEFAULT_GARMENT }]);
  const [prices, setPrices] = useState({});
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);

  useEffect(() => {
    api("/prices").then((r) => setPrices(r.prices)).catch(() => {});
  }, []);

  const estTotal = garments.reduce((sum, g) => {
    const p = g.priceOverride ? parseFloat(g.priceOverride) : (prices[g.name?.toLowerCase()] || 0);
    return sum + (p * (parseInt(g.quantity) || 0));
  }, 0);

  const addGarment = () => setGarments([...garments, { ...DEFAULT_GARMENT }]);
  const removeGarment = (i) => setGarments(garments.filter((_, idx) => idx !== i));
  const updateGarment = (i, field, val) => {
    const updated = [...garments];
    updated[i] = { ...updated[i], [field]: val };
    setGarments(updated);
  };

  const handleSubmit = async () => {
    setMsg(null);
    if (!form.customerName || !form.phone) {
      return setMsg({ type: "error", text: "Customer name and phone are required." });
    }
    if (garments.some((g) => !g.name || !g.quantity)) {
      return setMsg({ type: "error", text: "All garments must have a name and quantity." });
    }
    setLoading(true);
    try {
      const payload = {
        ...form,
        garments: garments.map((g) => ({
          name: g.name,
          quantity: parseInt(g.quantity),
          priceOverride: g.priceOverride ? parseFloat(g.priceOverride) : undefined,
        })),
      };
      const res = await api("/orders", { method: "POST", body: JSON.stringify(payload) });
      setLastOrder(res.order);
      setMsg({ type: "success", text: `Order ${res.order.orderId} created! Total: ₹${res.order.totalAmount}` });
      setForm({ customerName: "", phone: "" });
      setGarments([{ ...DEFAULT_GARMENT }]);
      onCreated?.();
    } catch (e) {
      setMsg({ type: "error", text: e.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={S.h2}>Create New Order</h2>
        <p style={{ color: "#64748B", fontSize: 14 }}>Fill in customer details and garments to generate an order</p>
      </div>

      {msg && <div style={S.alert(msg.type)}>{msg.text}</div>}

      {lastOrder && (
        <div style={{ ...S.card, background: "#F0FDF4", border: "1px solid #86EFAC" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#15803D", marginBottom: 12 }}>✅ Order Receipt</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 13 }}>
            <div><b>Order ID:</b> {lastOrder.orderId}</div>
            <div><b>Customer:</b> {lastOrder.customerName}</div>
            <div><b>Total:</b> <span style={{ fontSize: 16, fontWeight: 700, color: "#15803D" }}>₹{lastOrder.totalAmount}</span></div>
            <div><b>Est. Delivery:</b> {lastOrder.estimatedDelivery}</div>
          </div>
          <div style={{ marginTop: 12 }}>
            {lastOrder.garments.map((g) => (
              <div key={g.name} style={{ fontSize: 13, color: "#374151", padding: "3px 0" }}>
                {g.name} × {g.quantity} @ ₹{g.pricePerItem} = <b>₹{g.lineTotal}</b>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={S.card}>
        <div style={{ ...S.grid2, marginBottom: 16 }}>
          <div>
            <label style={S.label}>Customer Name *</label>
            <input style={S.input} placeholder="e.g. Priya Sharma" value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
          </div>
          <div>
            <label style={S.label}>Phone Number *</label>
            <input style={S.input} placeholder="e.g. 9876543210" value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={S.label}>Garments</label>
          {garments.map((g, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr auto", gap: 8, marginBottom: 8, alignItems: "center" }}>
              <div>
                <input style={S.input} list="garment-list" placeholder="Garment (e.g. Shirt)"
                  value={g.name} onChange={(e) => updateGarment(i, "name", e.target.value)} />
                <datalist id="garment-list">
                  {GARMENT_SUGGESTIONS.map((s) => <option key={s} value={s} />)}
                </datalist>
              </div>
              <input style={S.input} type="number" min="1" placeholder="Qty" value={g.quantity}
                onChange={(e) => updateGarment(i, "quantity", e.target.value)} />
              <input style={S.input} type="number" min="0" placeholder={`₹ Price (auto)`}
                value={g.priceOverride}
                onChange={(e) => updateGarment(i, "priceOverride", e.target.value)} />
              <button style={{ ...S.btnDanger, opacity: garments.length === 1 ? 0.4 : 1 }}
                onClick={() => garments.length > 1 && removeGarment(i)}>✕</button>
            </div>
          ))}
          <button style={S.btnSecondary} onClick={addGarment}>+ Add Garment</button>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 16, borderTop: "1px solid #F1F5F9" }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#1E293B" }}>
            Estimated Total: <span style={{ color: "#1E3A5F" }}>₹{estTotal.toFixed(0)}</span>
          </div>
          <button style={S.btnPrimary} onClick={handleSubmit} disabled={loading}>
            {loading ? "Creating..." : "Create Order →"}
          </button>
        </div>

        {/* Price reference */}
        <div style={{ marginTop: 20, padding: "12px 16px", background: "#F8FAFC", borderRadius: 8, border: "1px solid #E2E8F0" }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#64748B", marginBottom: 8 }}>DEFAULT PRICES</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 16px" }}>
            {Object.entries(prices).map(([item, price]) => (
              <span key={item} style={{ fontSize: 12, color: "#475569" }}>
                <b style={{ textTransform: "capitalize" }}>{item}</b> — ₹{price}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════════
// ORDERS LIST TAB
// ════════════════════════════════════════════════════════════════════════════════
function OrderCard({ order, onStatusChange, onDelete }) {
  const [updating, setUpdating] = useState(false);
  const [open, setOpen] = useState(false);

  const nextStatus = VALID_STATUSES[VALID_STATUSES.indexOf(order.status) + 1];

  const advance = async () => {
    if (!nextStatus) return;
    setUpdating(true);
    try {
      await api(`/orders/${order.orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      onStatusChange?.();
    } catch (e) {
      alert(e.message);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div style={{ ...S.card, marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: "#1E293B" }}>{order.customerName}</span>
            <span style={S.badge(order.status)}>{STATUS_ICONS[order.status]} {order.status}</span>
          </div>
          <div style={{ fontSize: 13, color: "#64748B" }}>
            📱 {order.phone} &nbsp;•&nbsp; 🪪 <code style={{ fontSize: 12, color: "#1E3A5F" }}>{order.orderId}</code>
            &nbsp;•&nbsp; 📅 {new Date(order.createdAt).toLocaleDateString("en-IN")}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#1E3A5F" }}>₹{order.totalAmount}</div>
          <div style={{ fontSize: 11, color: "#94A3B8" }}>Est. delivery {order.estimatedDelivery}</div>
        </div>
      </div>

      <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
        {order.garments.map((g) => (
          <span key={g.name} style={{
            padding: "3px 10px", borderRadius: 20, fontSize: 12,
            background: "#F1F5F9", color: "#475569", border: "1px solid #E2E8F0",
          }}>
            {g.name} × {g.quantity}
          </span>
        ))}
      </div>

      <div style={{ marginTop: 14, display: "flex", gap: 8, alignItems: "center" }}>
        {nextStatus && (
          <button style={S.btnPrimary} onClick={advance} disabled={updating}>
            {updating ? "..." : `Mark as ${nextStatus} →`}
          </button>
        )}
        <button style={S.btnSecondary} onClick={() => setOpen(!open)}>
          {open ? "Hide Details" : "View Details"}
        </button>
        <button style={{ ...S.btnDanger, marginLeft: "auto" }} onClick={() => onDelete(order.orderId)}>
          Delete
        </button>
      </div>

      {open && (
        <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid #F1F5F9" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#64748B", marginBottom: 8 }}>GARMENT BREAKDOWN</div>
          <table style={{ width: "100%", fontSize: 13, borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F8FAFC" }}>
                {["Garment", "Qty", "Price/item", "Total"].map((h) => (
                  <th key={h} style={{ padding: "6px 8px", textAlign: "left", color: "#64748B", fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {order.garments.map((g) => (
                <tr key={g.name} style={{ borderTop: "1px solid #F1F5F9" }}>
                  <td style={{ padding: "6px 8px", textTransform: "capitalize" }}>{g.name}</td>
                  <td style={{ padding: "6px 8px" }}>{g.quantity}</td>
                  <td style={{ padding: "6px 8px" }}>₹{g.pricePerItem}</td>
                  <td style={{ padding: "6px 8px", fontWeight: 700 }}>₹{g.lineTotal}</td>
                </tr>
              ))}
              <tr style={{ borderTop: "2px solid #E2E8F0", background: "#F8FAFC" }}>
                <td colSpan="3" style={{ padding: "8px 8px", fontWeight: 700, textAlign: "right" }}>Total</td>
                <td style={{ padding: "8px 8px", fontWeight: 800, fontSize: 15, color: "#1E3A5F" }}>₹{order.totalAmount}</td>
              </tr>
            </tbody>
          </table>

          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#64748B", marginBottom: 6 }}>STATUS HISTORY</div>
            <div style={{ display: "flex", gap: 8 }}>
              {order.statusHistory.map((h) => (
                <div key={h.status} style={{ textAlign: "center" }}>
                  <div style={S.badge(h.status)}>{STATUS_ICONS[h.status]} {h.status}</div>
                  <div style={{ fontSize: 10, color: "#94A3B8", marginTop: 2 }}>
                    {new Date(h.changedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OrdersList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: "", search: "", garment: "" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append("status", filters.status);
      if (filters.search) params.append("search", filters.search);
      if (filters.garment) params.append("garment", filters.garment);
      const res = await api(`/orders?${params}`);
      setOrders(res.orders);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    if (!window.confirm(`Delete order ${id}?`)) return;
    await api(`/orders/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <h2 style={S.h2}>All Orders</h2>
          <p style={{ color: "#64748B", fontSize: 14 }}>{orders.length} order{orders.length !== 1 ? "s" : ""} found</p>
        </div>
        <button style={S.btnSecondary} onClick={load}>🔄 Refresh</button>
      </div>

      {/* Filters */}
      <div style={{ ...S.card, marginBottom: 20 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
          <div>
            <label style={S.label}>Filter by Status</label>
            <select style={S.input} value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="">All statuses</option>
              {VALID_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label style={S.label}>Search (name / phone / ID)</label>
            <input style={S.input} placeholder="Type to search..." value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          </div>
          <div>
            <label style={S.label}>Filter by Garment</label>
            <input style={S.input} placeholder="e.g. Saree" value={filters.garment}
              onChange={(e) => setFilters({ ...filters, garment: e.target.value })} />
          </div>
        </div>
      </div>

      {/* Status quick-filter pills */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <button style={{
          ...S.btnSecondary,
          background: !filters.status ? "#1E3A5F" : undefined,
          color: !filters.status ? "#fff" : undefined,
        }} onClick={() => setFilters({ ...filters, status: "" })}>All</button>
        {VALID_STATUSES.map((s) => (
          <button key={s} style={{
            ...S.btnSecondary,
            background: filters.status === s ? STATUS_COLORS[s].bg : undefined,
            color: filters.status === s ? STATUS_COLORS[s].color : undefined,
            border: `1px solid ${filters.status === s ? STATUS_COLORS[s].border : "#CBD5E1"}`,
          }} onClick={() => setFilters({ ...filters, status: filters.status === s ? "" : s })}>
            {STATUS_ICONS[s]} {s}
          </button>
        ))}
      </div>

      {loading && <div style={{ textAlign: "center", padding: 40, color: "#64748B" }}>Loading orders...</div>}
      {!loading && orders.length === 0 && (
        <div style={{ textAlign: "center", padding: 40, color: "#94A3B8" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🧺</div>
          <div>No orders found. Try changing filters or create a new order.</div>
        </div>
      )}
      {orders.map((o) => (
        <OrderCard key={o.orderId} order={o} onStatusChange={load} onDelete={handleDelete} />
      ))}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════════
// ROOT APP
// ════════════════════════════════════════════════════════════════════════════════
function App() {
  const [tab, setTab] = useState("dashboard");
  const [refreshKey, setRefreshKey] = useState(0);

  const tabs = [
    { id: "dashboard", label: "📊 Dashboard" },
    { id: "create", label: "➕ New Order" },
    { id: "orders", label: "📋 Orders" },
  ];

  return (
    <div style={S.shell}>
      <nav style={S.nav}>
        <div style={S.navBrand}>
          <span>🧺</span>
          <span>CleanTrack</span>
          <span style={{ fontSize: 12, fontWeight: 400, opacity: 0.6, marginLeft: 4 }}>Laundry Manager</span>
        </div>
        <div style={{ fontSize: 13, opacity: 0.7 }}>{new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</div>
      </nav>

      <div style={S.tabs}>
        {tabs.map((t) => (
          <button key={t.id} style={{ ...S.tab, ...(tab === t.id ? S.tabActive : {}) }}
            onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      <div style={S.content}>
        {tab === "dashboard" && <Dashboard key={refreshKey} />}
        {tab === "create" && <CreateOrder onCreated={() => setRefreshKey((k) => k + 1)} />}
        {tab === "orders" && <OrdersList key={refreshKey} />}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
