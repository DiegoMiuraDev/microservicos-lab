/**
 * Payments service
 * ----------------
 * Conceitos:
 * - Dono exclusivo de payments_db
 * - Idempotência via Idempotency-Key (retry do cliente não duplica cobrança)
 * - Regra de negócio simples e explícita (didática)
 */

import express from "express";
import pg from "pg";
import { randomUUID } from "crypto";

const { PORT = 3002, DATABASE_URL, MAX_APPROVE_AMOUNT = "1000" } = process.env;
const maxApprove = Number(MAX_APPROVE_AMOUNT);

const app = express();
app.use(express.json());
const pool = new pg.Pool({ connectionString: DATABASE_URL });

function log(level, msg, fields = {}) {
  console.log(JSON.stringify({ level, service: "payments", msg, ts: new Date().toISOString(), ...fields }));
}

function requestId(req) {
  return req.header("x-request-id") || randomUUID();
}

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS charges (
      id UUID PRIMARY KEY,
      order_id UUID NOT NULL,
      amount NUMERIC(12,2) NOT NULL,
      status TEXT NOT NULL,
      idempotency_key TEXT NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "payments" });
});

app.get("/charges", async (req, res) => {
  const rid = requestId(req);
  const { rows } = await pool.query(
    `SELECT id AS "paymentId", order_id AS "orderId", amount::float, status,
            idempotency_key AS "idempotencyKey", created_at AS "createdAt"
     FROM charges ORDER BY created_at DESC LIMIT 50`
  );
  res.set("X-Request-Id", rid).json({ requestId: rid, charges: rows });
});

app.post("/charges", async (req, res) => {
  const rid = requestId(req);
  const { orderId, amount, customerName } = req.body ?? {};
  const idempotencyKey = req.header("idempotency-key");

  if (!orderId || typeof amount !== "number" || !idempotencyKey) {
    return res.status(400).set("X-Request-Id", rid).json({
      requestId: rid,
      error: "orderId, amount(number) e header Idempotency-Key são obrigatórios",
    });
  }

  // Idempotência: mesma key → mesmo resultado (não cria segunda cobrança)
  const existing = await pool.query(`SELECT * FROM charges WHERE idempotency_key = $1`, [idempotencyKey]);
  if (existing.rows[0]) {
    const row = existing.rows[0];
    log("info", "charge_idempotent_hit", { requestId: rid, paymentId: row.id, orderId: row.order_id });
    return res.set("X-Request-Id", rid).json({
      requestId: rid,
      paymentId: row.id,
      orderId: row.order_id,
      amount: Number(row.amount),
      status: row.status,
      idempotentReplay: true,
    });
  }

  const status = amount < maxApprove ? "APPROVED" : "DECLINED";
  const paymentId = randomUUID();

  await pool.query(
    `INSERT INTO charges (id, order_id, amount, status, idempotency_key)
     VALUES ($1, $2, $3, $4, $5)`,
    [paymentId, orderId, amount, status, idempotencyKey]
  );

  log("info", "charge_created", {
    requestId: rid,
    paymentId,
    orderId,
    amount,
    status,
    customerName: customerName || null,
  });

  res.status(201).set("X-Request-Id", rid).json({
    requestId: rid,
    paymentId,
    orderId,
    amount,
    status,
  });
});

await initDb();
app.listen(PORT, () => log("info", "listening", { port: Number(PORT) }));
