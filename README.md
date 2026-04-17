# 🧺 CleanTrack — Mini Laundry Order Management System

A lightweight, full-stack order management system for dry cleaning stores. Built with Node.js + Express (backend) and React (frontend), with in-memory storage, complete CRUD operations, filtering, a live dashboard, and estimated delivery dates.

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js v16+ installed
- npm v8+

### 1. Clone / Download

```bash
git clone <your-repo-url>
cd laundry-system
```

### 2. Start the Backend

```bash
cd backend
npm install
npm start
# Server runs on http://localhost:3001
```

### 3. Start the Frontend (separate terminal)

```bash
cd frontend
npm install
npm start
# Opens http://localhost:3000 automatically
```

> The frontend proxies API calls to `localhost:3001` automatically.

### Backend-only (no frontend)
Use the Postman collection or curl commands below to test all API endpoints directly.

---

## ✅ Features Implemented

### Core Features
| Feature | Status |
|---|---|
| Create Order (name, phone, garments, qty) | ✅ |
| Auto-calculated bill with price list | ✅ |
| Unique Order ID (e.g. `ORD-A3F8B2D1`) | ✅ |
| Order status: RECEIVED → PROCESSING → READY → DELIVERED | ✅ |
| Update order status (enforces forward-only flow) | ✅ |
| List all orders | ✅ |
| Filter by status | ✅ |
| Filter by customer name / phone | ✅ |
| Search by Order ID | ✅ |
| Dashboard: total orders, revenue, orders-per-status | ✅ |

### Bonus Features
| Feature | Status |
|---|---|
| React frontend with full UI | ✅ |
| Filter orders by garment type | ✅ |
| Estimated delivery date (2 business days) | ✅ |
| Status history tracking per order | ✅ |
| Today's revenue on dashboard | ✅ |
| Top garments leaderboard | ✅ |
| Custom price override per order item | ✅ |
| Delete order | ✅ |
| Demo/seed data on startup | ✅ |
| Price reference table in UI | ✅ |

---

## 🤖 AI Usage Report

### Tools Used
- **Claude (Anthropic)** — Primary tool for scaffolding, architecture decisions, and code generation
- **GitHub Copilot** — Inline code suggestions during manual edits

### How AI Was Used

#### 1. Architecture Design
**Prompt used:**
> "Design a simple Node.js Express API for a dry cleaning order management system. It needs: create order with customer info and garments, status tracking (RECEIVED → PROCESSING → READY → DELIVERED), billing calculation, and a dashboard. Use in-memory storage. Make it clean and production-readable."

AI generated the full server structure including routing, the `Map`-based storage, and the billing helper function. This saved ~40 minutes of boilerplate.

#### 2. React Frontend
**Prompt used:**
> "Build a React frontend for this laundry management system. Tabs: Dashboard, Create Order, Orders List. The dashboard should show stat cards and a status breakdown. Order creation should support dynamic garment rows with a datalist for suggestions. Orders list should have filter pills and expandable order cards."

AI scaffolded the full component structure. The styling system (the `S` object) was AI-generated, then manually tuned for spacing and dark values.

#### 3. Estimated Delivery Logic
**Prompt used:**
> "Write a JavaScript function that returns a date 2 business days from now, skipping weekends."

AI produced the `getEstimatedDelivery()` function correctly on first try.

### Where AI Got It Wrong / What I Fixed

| Problem | Fix |
|---|---|
| AI used `res.send()` instead of `res.json()` in some routes | Changed all to `res.json()` for consistency |
| AI generated status validation that allowed backward status moves without warning | Added index comparison logic to block regression |
| AI's React component had `<form>` tags causing page reload on submit | Replaced with `<div>` + `onClick` handlers |
| AI didn't seed demo data | Added `seedDemoData()` to make the app feel alive on first run |
| AI's CSS used hardcoded colors that broke in edge cases | Refactored to a `S` style object with semantic variables |
| AI didn't include the `garment` query filter (bonus feature) | Added manually to both backend route and frontend filter UI |

---

## ⚖️ Tradeoffs

### What I Skipped
- **Authentication** — No login/JWT. For a real store, you'd add basic auth or session tokens.
- **Persistent database** — In-memory storage means data resets on server restart. MongoDB/SQLite would be the next step.
- **Edit order** — You can update status but not garment contents after creation. Easy to add with a `PUT /orders/:id` route.
- **Pagination** — All orders load at once. Fine for a small store, would need cursor pagination for 1000+ orders.

### What I'd Improve With More Time
- Add SQLite (zero-config) for persistence without needing a cloud DB
- Add JWT-based login for store staff
- WhatsApp/SMS notification when order status changes to READY
- Print receipt as PDF
- Weekly revenue chart on the dashboard
- Mobile-responsive layout improvements

---

## 📡 API Reference

Base URL: `http://localhost:3001`

### Health Check
```
GET /health
```

### Get Price List
```
GET /prices
```

### Create Order
```
POST /orders
Content-Type: application/json

{
  "customerName": "Priya Sharma",
  "phone": "9876543210",
  "garments": [
    { "name": "Saree", "quantity": 2 },
    { "name": "Shirt", "quantity": 3, "priceOverride": 45 }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "order": {
    "orderId": "ORD-A3F8B2D1",
    "customerName": "Priya Sharma",
    "phone": "9876543210",
    "garments": [
      { "name": "Saree", "quantity": 2, "pricePerItem": 120, "lineTotal": 240 },
      { "name": "Shirt", "quantity": 3, "pricePerItem": 45, "lineTotal": 135 }
    ],
    "totalAmount": 375,
    "status": "RECEIVED",
    "estimatedDelivery": "2025-07-21",
    "createdAt": "2025-07-19T09:00:00.000Z",
    "statusHistory": [...]
  }
}
```

### List Orders (with filters)
```
GET /orders
GET /orders?status=READY
GET /orders?search=priya
GET /orders?status=PROCESSING&garment=saree
```

### Get Single Order
```
GET /orders/:orderId
```

### Update Order Status
```
PATCH /orders/:orderId/status
Content-Type: application/json

{ "status": "PROCESSING" }
```

### Delete Order
```
DELETE /orders/:orderId
```

### Dashboard
```
GET /dashboard
```

**Response:**
```json
{
  "success": true,
  "dashboard": {
    "totalOrders": 12,
    "totalRevenue": 4850,
    "revenueToday": 750,
    "ordersPerStatus": { "RECEIVED": 3, "PROCESSING": 2, "READY": 4, "DELIVERED": 3 },
    "topGarments": [{ "name": "shirt", "count": 18 }],
    "pendingOrders": 5
  }
}
```

---

## 🧪 Quick curl Tests

```bash
# Create an order
curl -X POST http://localhost:3001/orders \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul Mehta","phone":"9123456789","garments":[{"name":"Shirt","quantity":3},{"name":"Pants","quantity":2}]}'

# List all orders
curl http://localhost:3001/orders

# Filter by status
curl "http://localhost:3001/orders?status=RECEIVED"

# Update status (replace ORDER_ID)
curl -X PATCH http://localhost:3001/orders/ORDER_ID/status \
  -H "Content-Type: application/json" \
  -d '{"status":"PROCESSING"}'

# Dashboard
curl http://localhost:3001/dashboard
```

---

## 🗂️ Project Structure

```
laundry-system/
├── backend/
│   ├── server.js          # Express API — all routes, business logic
│   └── package.json
├── frontend/
│   ├── src/
│   │   └── index.js       # Full React app (single file, all components)
│   ├── public/
│   │   └── index.html
│   └── package.json
└── README.md
```

---

## 💡 Default Price List

| Garment | Price |
|---|---|
| Shirt | ₹40 |
| T-Shirt | ₹35 |
| Pants / Jeans | ₹50–60 |
| Kurta | ₹60 |
| Saree | ₹120 |
| Dress | ₹130 |
| Suit | ₹200 |
| Jacket | ₹150 |
| Blanket | ₹250 |
| Bedsheet | ₹100 |
| Curtain | ₹180 |
| Other | ₹80 (fallback) |

Prices can be overridden per item at order creation time.
