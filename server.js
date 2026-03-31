import bcrypt from "bcryptjs";
import cors from "cors";
import crypto from "crypto";
import dotenv from "dotenv";
import express from "express";
import jwt from "jsonwebtoken";
import { createServer } from "http";
import path from "path";
import { Server } from "socket.io";
import { fileURLToPath } from "url";
import { pool } from "./db.js";
import { allow, auth } from "./middleware.js";

dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, { cors: { origin: process.env.FRONTEND_URL || "*" } });
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(cors({ origin: process.env.FRONTEND_URL || "*" }));
app.use(express.json());

const signToken = (user) => jwt.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET, { expiresIn: "1d" });
const razorpaySecret = process.env.RAZORPAY_KEY_SECRET || "dev_secret";

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/auth/signup", async (req, res) => {
  const { name, email, password, role = "attendee" } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const { rows } = await pool.query(
    "INSERT INTO users(name,email,password_hash,role) VALUES ($1,$2,$3,$4) RETURNING id,name,email,role",
    [name, email, hash, role]
  );
  res.status(201).json({ user: rows[0] });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  const user = rows[0];
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });
  res.json({ token: signToken(user), user: { id: user.id, email: user.email, name: user.name, role: user.role } });
});

app.post("/api/auth/forgot-password", async (req, res) => {
  const token = crypto.randomUUID();
  await pool.query("UPDATE users SET reset_token=$1 WHERE email=$2", [token, req.body.email]);
  res.json({ message: `Reset token generated. Use token: ${token}` });
});

app.get("/api/events", async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 6);
  const offset = (page - 1) * limit;
  const { rows } = await pool.query(
    "SELECT * FROM events ORDER BY event_date ASC LIMIT $1 OFFSET $2",
    [limit, offset]
  );
  res.json({ events: rows, page });
});

app.get("/api/events/:id", async (req, res) => {
  const { rows } = await pool.query("SELECT * FROM events WHERE id=$1", [req.params.id]);
  if (!rows[0]) return res.status(404).json({ message: "Event not found" });
  res.json({ event: rows[0] });
});

app.post("/api/payments/create-order", auth, async (req, res) => {
  const amount = Number(req.body.amount || 0);
  if (!amount || amount < 1) return res.status(400).json({ message: "Invalid amount" });
  const orderId = `order_${crypto.randomBytes(8).toString("hex")}`;
  res.json({ orderId, amount, currency: "INR", key: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder" });
});

app.post("/api/payments/verify", auth, async (req, res) => {
  const { orderId, paymentId, signature, mock } = req.body;
  if (!orderId || !paymentId) return res.status(400).json({ message: "orderId and paymentId required" });
  if (mock === true && process.env.NODE_ENV !== "production") {
    return res.json({ verified: true, mode: "mock" });
  }

  const generated = crypto.createHmac("sha256", razorpaySecret).update(`${orderId}|${paymentId}`).digest("hex");
  if (generated !== signature) return res.status(400).json({ message: "Payment signature verification failed" });
  res.json({ verified: true, mode: "signature" });
});

app.post("/api/bookings", auth, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { eventId, qty, ticketType, total, details, payment } = req.body;
    if (!payment?.orderId || !payment?.paymentId) throw new Error("Payment is required");
    const lock = await client.query("SELECT available_inventory FROM events WHERE id=$1 FOR UPDATE", [eventId]);
    if (!lock.rows[0] || lock.rows[0].available_inventory < qty) throw new Error("Insufficient inventory");

    await client.query(
      "INSERT INTO bookings(user_id,event_id,ticket_type,quantity,total_amount,attendee_name,attendee_phone) VALUES ($1,$2,$3,$4,$5,$6,$7)",
      [req.user.id, eventId, ticketType, qty, total, details?.fullName || "", details?.phone || ""]
    );
    const update = await client.query("UPDATE events SET available_inventory=available_inventory-$1 WHERE id=$2 RETURNING id, available_inventory", [qty, eventId]);
    await client.query("COMMIT");
    io.emit("inventory:update", update.rows[0]);
    res.status(201).json({ message: "Booking confirmed" });
  } catch (err) {
    await client.query("ROLLBACK");
    res.status(400).json({ message: err.message });
  } finally {
    client.release();
  }
});

app.get("/api/bookings/me", auth, async (req, res) => {
  const { rows } = await pool.query(
    "SELECT b.*, e.title, e.venue, e.event_date FROM bookings b JOIN events e ON e.id=b.event_id WHERE b.user_id=$1 ORDER BY b.created_at DESC",
    [req.user.id]
  );
  res.json({ bookings: rows });
});

app.post("/api/organizer/events", auth, allow("organizer", "admin"), async (req, res) => {
  const { title, description, venue, eventDate, priceMin, priceMax, inventory } = req.body;
  const { rows } = await pool.query(
    "INSERT INTO events(organizer_id,title,description,venue,event_date,price_min,price_max,total_inventory,available_inventory) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$8) RETURNING *",
    [req.user.id, title, description, venue, eventDate, priceMin, priceMax, inventory]
  );
  res.status(201).json({ event: rows[0] });
});

app.get("/api/organizer/analytics", auth, allow("organizer", "admin"), async (req, res) => {
  const { rows } = await pool.query(
    `SELECT COUNT(b.id)::int AS bookings, COALESCE(SUM(b.total_amount),0)::int AS revenue
     FROM bookings b JOIN events e ON e.id=b.event_id WHERE e.organizer_id=$1`,
    [req.user.id]
  );
  res.json({ organizer: rows[0] });
});

app.get("/api/admin/analytics", auth, allow("admin"), async (_req, res) => {
  const [users, events, bookings] = await Promise.all([
    pool.query("SELECT role, COUNT(*)::int FROM users GROUP BY role"),
    pool.query("SELECT COUNT(*)::int AS total_events FROM events"),
    pool.query("SELECT COUNT(*)::int AS total_bookings, COALESCE(SUM(total_amount),0)::int AS revenue FROM bookings"),
  ]);
  res.json({ usersByRole: users.rows, events: events.rows[0], bookings: bookings.rows[0] });
});

// Serve the built React app from one backend domain.
app.use(express.static(path.join(__dirname, "public")));
app.get("/{*any}", (req, res, next) => {
  if (req.path.startsWith("/api") || req.path.startsWith("/socket.io")) return next();
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

io.on("connection", () => {});

const port = process.env.PORT || 5000;
server.listen(port, () => {
  console.log(`EventCraft backend running on ${port}`);
});
