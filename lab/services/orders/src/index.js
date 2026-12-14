/**
 * Orders service
 * -------------
 * Conceitos neste arquivo:
 * - Database per service (só orders_db)
 * - Comunicação síncrona com Payments (HTTP + timeout)
 * - Comunicação assíncrona com Notifications (publica evento na fila)
 * - Correlation id (X-Request-Id) nos logs
 * - Serviço stateless: escala horizontalmente; estado fica no Postgres
 */

import express from "express";
import pg from "pg";
import amqp from "amqplib";
import { randomUUID } from "crypto";

const {
  PORT = 3001,
  DATABASE_URL,
  PAYMENTS_URL = "http://payments:3002",
  PAYMENTS_TIMEOUT_MS = "2500",
  RABBITMQ_URL,
  ORDER_PAID_QUEUE = "order.paid",
} = process.env;

const app = express();
app.use(express.json());

const pool = new pg.Pool({ connectionString: DATABASE_URL });

function log(level, msg, fields = {}) {
  console.log(JSON.stringify({ level, service: "orders", msg, ts: new Date().toISOString(), ...fields }));
}

function requestId(req) {
  return req.header("x-request-id") || randomUUID();
}

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id UUID PRIMARY KEY,
      customer_name TEXT NOT NULL,
      item TEXT NOT NULL,
      amount NUMERIC(12,2) NOT NULL,
      status TEXT NOT NULL,
      payment_id UUID,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

let channel;

async function connectQueue() {
  const conn = await amqp.connect(RABBITMQ_URL);
  channel = await conn.createChannel();
  await channel.assertQueue(ORDER_PAID_QUEUE, { durable: true });
  log("info", "rabbit_connected", { queue: ORDER_PAID_QUEUE });
}

async function publishOrderPaid(event) {
  if (!channel) throw new Error("rabbit_not_ready");
  channel.sendToQueue(ORDER_PAID_QUEUE, Buffer.from(JSON.stringify(event)), {
    persistent: true,
    contentType: "application/json",
    messageId: event.eventId,
  });
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "orders" });
});

/** Lista pedidos — leitura local do próprio banco */
app.get("/orders", async (req, res) => {
  const rid = requestId(req);
  const { rows } = await pool.query(
    `SELECT id, customer_name AS "customerName", item, amount::float, status,
            payment_id AS "paymentId", created_at AS "createdAt"
     FROM orders ORDER BY created_at DESC LIMIT 50`
  );
  log("info", "orders_listed", { requestId: rid, count: rows.length });
  res.set("X-Request-Id", rid).json({ requestId: rid, orders: rows });
});

/**
 * Cria pedido + cobra (sync) + notifica (async)
 * Fluxo didático de orquestração simples dentro do serviço de Orders.
 */
app.post("/orders", async (req, res) => {
  const rid = requestId(req);
  const { customerName, item, amount } = req.body ?? {};

  if (!customerName || !item || typeof amount !== "number") {
    return res.status(400).set("X-Request-Id", rid).json({
      requestId: rid,
      error: "body inválido: customerName, item, amount(number)",
    });
  }

  const orderId = randomUUID();
  // Idempotency-Key: se o cliente repetir o POST com a mesma key, Payments não duplica cobrança
  const idempotencyKey = req.header("idempotency-key") || orderId;

  await pool.query(
    `INSERT INTO orders (id, customer_name, item, amount, status)
     VALUES ($1, $2, $3, $4, 'PENDING')`,
    [orderId, customerName, item, amount]
  );
  log("info", "order_created", { requestId: rid, orderId, amount });

  let payment;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Number(PAYMENTS_TIMEOUT_MS));

    const payRes = await fetch(`${PAYMENTS_URL}/charges`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-Request-Id": rid,
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({ orderId, amount, customerName }),
      signal: controller.signal,
    });
    clearTimeout(timer);
    payment = await payRes.json();

    if (!payRes.ok) {
      await pool.query(`UPDATE orders SET status = 'FAILED' WHERE id = $1`, [orderId]);
      log("error", "payment_http_error", { requestId: rid, orderId, status: payRes.status, payment });
      return res.status(502).set("X-Request-Id", rid).json({
        requestId: rid,
        orderId,
        status: "FAILED",
        error: "payments_unavailable_or_rejected",
        payment,
      });
    }
  } catch (err) {
    await pool.query(`UPDATE orders SET status = 'FAILED' WHERE id = $1`, [orderId]);
    log("error", "payment_timeout_or_network", {
      requestId: rid,
      orderId,
      error: err.name === "AbortError" ? "timeout" : String(err.message || err),
    });
    return res.status(504).set("X-Request-Id", rid).json({
      requestId: rid,
      orderId,
      status: "FAILED",
      error: "payments_timeout_or_network",
    });
  }

  const approved = payment.status === "APPROVED";
  const status = approved ? "PAID" : "DECLINED";

  await pool.query(`UPDATE orders SET status = $2, payment_id = $3 WHERE id = $1`, [
    orderId,
    status,
    payment.paymentId ?? null,
  ]);
  log("info", "order_finalized", { requestId: rid, orderId, status, paymentId: payment.paymentId });

  // Async: notificação fora do caminho crítico — se a fila falhar, o pedido já está PAID
  if (approved) {
    const event = {
      eventId: randomUUID(),
      type: "OrderPaid",
      orderId,
      customerName,
      amount,
      item,
      requestId: rid,
      occurredAt: new Date().toISOString(),
    };
    try {
      await publishOrderPaid(event);
      log("info", "order_paid_published", { requestId: rid, orderId, eventId: event.eventId });
    } catch (err) {
      log("error", "order_paid_publish_failed", {
        requestId: rid,
        orderId,
        error: String(err.message || err),
        note: "pedido permanece PAID; notificacao pode ser reprocessada depois (outbox seria o upgrade)",
      });
    }
  }

  res.status(201).set("X-Request-Id", rid).json({
    requestId: rid,
    orderId,
    status,
    payment,
  });
});

app.get("/orders/:id", async (req, res) => {
  const rid = requestId(req);
  const { rows } = await pool.query(
    `SELECT id, customer_name AS "customerName", item, amount::float, status,
            payment_id AS "paymentId", created_at AS "createdAt"
     FROM orders WHERE id = $1`,
    [req.params.id]
  );
  if (!rows[0]) {
    return res.status(404).set("X-Request-Id", rid).json({ requestId: rid, error: "not_found" });
  }
  res.set("X-Request-Id", rid).json({ requestId: rid, order: rows[0] });
});

await initDb();
await connectQueue();
app.listen(PORT, () => log("info", "listening", { port: Number(PORT) }));
