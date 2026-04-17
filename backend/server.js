const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(cors());
app.use(express.json());

// ─── In-memory storage ───────────────────────────────────────────────────────
const orders = new Map();

// ─── Pricing config (easily editable) ────────────────────────────────────────
const PRICE_LIST = {
  shirt: 40,
  pants: 50,
  saree: 120,
  suit: 200,
  jacket: 150,
  kurta: 60,
  dress: 130,
  tshirt: 35,
  jeans: 60,
  blanket: 250,
  curtain: 180,
  bedsheet: 100,
};

// ─── Status flow ─────────────────────────────────────────────────────────────
const VALID_STATUSES = ["RECEIVED", "PROCESSING", "READY", "DELIVERED"];

// ─── Helper: calculate bill ───────────────────────────────────────────────────
function calculateBill(garments) {
  let total = 0;
  const breakdown = garments.map((g) => {
    const itemName = g.name.toLowerCase().trim();
    const pricePerItem = g.priceOverride ?? PRICE_LIST[itemName] ?? 80; // fallback ₹80
    const lineTotal = pricePerItem * g.quantity;
    total += lineTotal;
    return { ...g, pricePerItem, lineTotal };
  });
  return { breakdown, total };
}

// ─── Helper: estimated delivery date (2 business days) ───────────────────────
function getEstimatedDelivery() {
  const d = new Date();
  let added = 0;
  while (added < 2) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) added++;
  }
  return d.toISOString().split("T")[0];
}

// ════════════════════════════════════════════════════════════════════════════════
// ROUTES
// ════════════════════════════════════════════════════════════════════════════════

// GET /health
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Laundry Management System is running" });
});

// GET /prices  — return the price list so frontend can show it
app.get("/prices", (req, res) => {
  res.json({ prices: PRICE_LIST });
});

// ── CREATE ORDER ──────────────────────────────────────────────────────────────
// POST /orders
app.post("/orders", (req, res) => {
  const { customerName, phone, garments } = req.body;

  // Validation
  if (!customerName || !customerName.trim()) {
    return res.status(400).json({ error: "customerName is required" });
  }
  if (!phone || !phone.trim()) {
    return res.status(400).json({ error: "phone is required" });
  }
  if (!garments || !Array.isArray(garments) || garments.length === 0) {
    return res.status(400).json({ error: "garments array is required and must not be empty" });
  }
  for (const g of garments) {
    if (!g.name || !g.name.trim()) {
      return res.status(400).json({ error: "Each garment must have a name" });
    }
    if (!g.quantity || g.quantity < 1) {
      return res.status(400).json({ error: `Garment '${g.name}' must have quantity >= 1` });
    }
  }

  const orderId = `ORD-${uuidv4().split("-")[0].toUpperCase()}`;
  const { breakdown, total } = calculateBill(garments);

  const order = {
    orderId,
    customerName: customerName.trim(),
    phone: phone.trim(),
    garments: breakdown,
    totalAmount: total,
    status: "RECEIVED",
    estimatedDelivery: getEstimatedDelivery(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    statusHistory: [{ status: "RECEIVED", changedAt: new Date().toISOString() }],
  };

  orders.set(orderId, order);
  return res.status(201).json({ success: true, order });
});

// ── GET ALL ORDERS (with filters) ────────────────────────────────────────────
// GET /orders?status=READY&search=john&garment=shirt
app.get("/orders", (req, res) => {
  const { status, search, garment } = req.query;
  let result = Array.from(orders.values());

  if (status) {
    const upperStatus = status.toUpperCase();
    if (!VALID_STATUSES.includes(upperStatus)) {
      return res.status(400).json({ error: `Invalid status. Valid: ${VALID_STATUSES.join(", ")}` });
    }
    result = result.filter((o) => o.status === upperStatus);
  }

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(
      (o) =>
        o.customerName.toLowerCase().includes(q) ||
        o.phone.includes(q) ||
        o.orderId.toLowerCase().includes(q)
    );
  }

  // Bonus: filter by garment type
  if (garment) {
    const g = garment.toLowerCase();
    result = result.filter((o) =>
      o.garments.some((item) => item.name.toLowerCase().includes(g))
    );
  }

  result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return res.json({ success: true, count: result.length, orders: result });
});

// ── GET SINGLE ORDER ──────────────────────────────────────────────────────────
app.get("/orders/:orderId", (req, res) => {
  const order = orders.get(req.params.orderId.toUpperCase());
  if (!order) return res.status(404).json({ error: "Order not found" });
  return res.json({ success: true, order });
});

// ── UPDATE ORDER STATUS ───────────────────────────────────────────────────────
app.patch("/orders/:orderId/status", (req, res) => {
  const order = orders.get(req.params.orderId.toUpperCase());
  if (!order) return res.status(404).json({ error: "Order not found" });

  const { status } = req.body;
  if (!status) return res.status(400).json({ error: "status field is required" });

  const upperStatus = status.toUpperCase();
  if (!VALID_STATUSES.includes(upperStatus)) {
    return res.status(400).json({ error: `Invalid status. Valid: ${VALID_STATUSES.join(", ")}` });
  }

  const currentIndex = VALID_STATUSES.indexOf(order.status);
  const newIndex = VALID_STATUSES.indexOf(upperStatus);
  if (newIndex < currentIndex) {
    return res.status(400).json({
      error: `Cannot go back from ${order.status} to ${upperStatus}`,
    });
  }

  order.status = upperStatus;
  order.updatedAt = new Date().toISOString();
  order.statusHistory.push({ status: upperStatus, changedAt: new Date().toISOString() });
  orders.set(order.orderId, order);

  return res.json({ success: true, order });
});

// ── DELETE ORDER ──────────────────────────────────────────────────────────────
app.delete("/orders/:orderId", (req, res) => {
  const key = req.params.orderId.toUpperCase();
  if (!orders.has(key)) return res.status(404).json({ error: "Order not found" });
  orders.delete(key);
  return res.json({ success: true, message: "Order deleted" });
});

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
app.get("/dashboard", (req, res) => {
  const all = Array.from(orders.values());
  const totalRevenue = all.reduce((sum, o) => sum + o.totalAmount, 0);

  const ordersPerStatus = {};
  for (const s of VALID_STATUSES) ordersPerStatus[s] = 0;
  for (const o of all) ordersPerStatus[o.status]++;

  // Top garments
  const garmentCount = {};
  for (const o of all) {
    for (const g of o.garments) {
      const name = g.name.toLowerCase();
      garmentCount[name] = (garmentCount[name] || 0) + g.quantity;
    }
  }
  const topGarments = Object.entries(garmentCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  // Revenue today
  const today = new Date().toISOString().split("T")[0];
  const revenueToday = all
    .filter((o) => o.createdAt.startsWith(today))
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return res.json({
    success: true,
    dashboard: {
      totalOrders: all.length,
      totalRevenue,
      revenueToday,
      ordersPerStatus,
      topGarments,
      pendingOrders: ordersPerStatus["RECEIVED"] + ordersPerStatus["PROCESSING"],
    },
  });
});

// ─── Seed some demo data ──────────────────────────────────────────────────────
function seedDemoData() {
  const demoOrders = [
    {
      customerName: "Priya Sharma",
      phone: "9876543210",
      garments: [
        { name: "Saree", quantity: 2 },
        { name: "Blouse", quantity: 3 },
      ],
      status: "DELIVERED",
    },
    {
      customerName: "Rahul Mehta",
      phone: "9123456780",
      garments: [
        { name: "Shirt", quantity: 5 },
        { name: "Pants", quantity: 3 },
      ],
      status: "READY",
    },
    {
      customerName: "Sunita Patil",
      phone: "9001234567",
      garments: [
        { name: "Suit", quantity: 1 },
        { name: "Kurta", quantity: 2 },
      ],
      status: "PROCESSING",
    },
    {
      customerName: "Amit Joshi",
      phone: "9988776655",
      garments: [
        { name: "Blanket", quantity: 2 },
        { name: "Bedsheet", quantity: 3 },
      ],
      status: "RECEIVED",
    },
  ];

  for (const d of demoOrders) {
    const orderId = `ORD-${uuidv4().split("-")[0].toUpperCase()}`;
    const { breakdown, total } = calculateBill(d.garments);
    const statusIdx = VALID_STATUSES.indexOf(d.status);
    const history = VALID_STATUSES.slice(0, statusIdx + 1).map((s) => ({
      status: s,
      changedAt: new Date(Date.now() - Math.random() * 86400000 * 3).toISOString(),
    }));
    orders.set(orderId, {
      orderId,
      customerName: d.customerName,
      phone: d.phone,
      garments: breakdown,
      totalAmount: total,
      status: d.status,
      estimatedDelivery: getEstimatedDelivery(),
      createdAt: new Date(Date.now() - Math.random() * 86400000 * 5).toISOString(),
      updatedAt: new Date().toISOString(),
      statusHistory: history,
    });
  }
}

seedDemoData();

// ─── Start server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n🧺 Laundry Management System running on http://localhost:${PORT}`);
  console.log(`📋 Endpoints:`);
  console.log(`   GET  /health`);
  console.log(`   GET  /prices`);
  console.log(`   GET  /dashboard`);
  console.log(`   POST /orders`);
  console.log(`   GET  /orders?status=&search=&garment=`);
  console.log(`   GET  /orders/:orderId`);
  console.log(`   PATCH /orders/:orderId/status`);
  console.log(`   DELETE /orders/:orderId\n`);
});

module.exports = app;
