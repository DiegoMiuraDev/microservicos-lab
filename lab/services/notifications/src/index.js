/**
 * Notifications service
 * ---------------------
 * Conceitos:
 * - Consumidor assíncrono (não está no caminho crítico do checkout)
 * - Idempotência em memória (didática): em produção usaria Redis/DB
 * - Se este serviço cair, pedidos ainda são pagos — degradação graciosa
 */

import express from "express";
import amqp from "amqplib";

const {
  PORT = 3003,
  RABBITMQ_URL,
  ORDER_PAID_QUEUE = "order.paid",
} = process.env;

const app = express();
const seen = new Set(); // lab only — reinicia zera; upgrade: tabela processed_events

function log(level, msg, fields = {}) {
  console.log(
    JSON.stringify({ level, service: "notifications", msg, ts: new Date().toISOString(), ...fields })
  );
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "notifications", processed: seen.size });
});

async function startConsumer() {
  const conn = await amqp.connect(RABBITMQ_URL);
  const channel = await conn.createChannel();
  await channel.assertQueue(ORDER_PAID_QUEUE, { durable: true });
  channel.prefetch(1);

  log("info", "consuming", { queue: ORDER_PAID_QUEUE });

  channel.consume(ORDER_PAID_QUEUE, async (msg) => {
    if (!msg) return;
    let event;
    try {
      event = JSON.parse(msg.content.toString());
    } catch {
      log("error", "invalid_json");
      channel.nack(msg, false, false);
      return;
    }

    const eventId = event.eventId || msg.properties.messageId;
    if (eventId && seen.has(eventId)) {
      log("info", "duplicate_ignored", { eventId, requestId: event.requestId });
      channel.ack(msg);
      return;
    }

    // "Enviar e-mail" — no lab só logamos
    log("info", "email_sent", {
      to: event.customerName,
      subject: `Pedido ${event.orderId} pago`,
      amount: event.amount,
      item: event.item,
      eventId,
      requestId: event.requestId,
    });

    if (eventId) seen.add(eventId);
    channel.ack(msg);
  });
}

app.listen(PORT, () => log("info", "listening", { port: Number(PORT) }));

// Reconecta se o broker ainda estiver subindo
async function boot() {
  for (let i = 1; i <= 20; i++) {
    try {
      await startConsumer();
      return;
    } catch (err) {
      log("warn", "rabbit_retry", { attempt: i, error: String(err.message || err) });
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  log("error", "rabbit_give_up");
  process.exit(1);
}

boot();
