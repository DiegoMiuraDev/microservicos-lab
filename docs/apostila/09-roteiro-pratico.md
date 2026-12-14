# 09 — Roteiro prático (mini sistema)

Objetivo: construir um **lab pequeno** que force os conceitos — não um clone do Nubank.

## Domínio sugerido: “Orla Shop” (pedido + pagamento)

Fluxo:

1. Cliente cria **pedido** (itens + valor).
2. Serviço de Pedidos persiste e pede **pagamento** (sync) *ou* publica comando/evento.
3. Pagamentos aprova/recusa (regra simples: valor < 1000 → aprova).
4. Pedidos atualiza status (`PAGO` / `RECUSADO`).
5. Evento `PedidoPago` → Notificações “envia e-mail” (log basta).

Comece **sincrono** (Pedidos → Pagamentos HTTP). Depois evolua para **evento** na notificação.

## Arquitetura alvo (fase 2)

```
Cliente
  → Gateway (:8080)
      → orders (:3001)
      → payments (:3002)
      → notifications (:3003)  // consome fila

Postgres (orders_db, payments_db)
RabbitMQ
```

## Fases (não pule)

### Fase 0 — Monólito modular (1–2 dias)

Uma app com pastas `orders/`, `payments/`, `notifications/`.

- Um Postgres
- Endpoints: criar pedido, pagar, listar
- Testes do fluxo feliz

**Por quê:** sentir o domínio *antes* de distribuir.

### Fase 1 — Extrair Pagamentos (2–3 dias)

- Serviço `payments` com banco próprio
- Pedidos chama `POST /charges` via HTTP
- Timeout + tratamento de erro
- Docker Compose com 2 apps + 2 DBs

**Checklist de aprendizado:** database per service, sync, falha parcial.

### Fase 2 — Notificações assíncronas (2–3 dias)

- Ao pagar, Pedidos grava outbox **ou** publica `PedidoPago`
- `notifications` consome e loga “email enviado”
- Idempotência por `eventId`

**Checklist:** async, idempotência, desacoplamento.

### Fase 3 — Gateway + correlation id (1–2 dias)

- Nginx ou serviço gateway
- Header `X-Request-Id` propagado
- Logs JSON com o id

**Checklist:** gateway, observabilidade mínima.

### Fase 4 — Resiliência (1–2 dias)

- Timeout no client HTTP
- Retry só em 503 (com idempotency key)
- “Circuit breaker” simples (contador de falhas → open)
- Fallback: se notificações/broker cair, pedido ainda conclui

### Fase 5 — (Opcional) Saga de cancelamento

- Cancelar pedido pago → estorno em Pagamentos → evento `PedidoCancelado`

## Estrutura de pastas sugerida

```
/
  README.md
  docs/apostila/          ← você está aqui
  lab/
    docker-compose.yml
    gateway/
    services/
      orders/
      payments/
      notifications/
```

Quando for codar, crie a pasta `lab/`. A apostila fica em `docs/`.

## Critérios de “pronto para demo/entrevista”

Você consegue:

1. Subir com `docker compose up` e mostrar o fluxo.
2. Explicar por que bancos são separados.
3. Derrubar Pagamentos e mostrar o que acontece (timeout/erro controlado).
4. Mostrar log com o mesmo `requestId` em dois serviços.
5. Explicar o que ainda *não* tem (mesh, K8s, CQRS…) e por que não precisou.

## Armadilhas comuns no lab

| Armadilha | Correção |
|-----------|----------|
| Um banco só “temporário” | Separe já |
| Sem timeout | Coloque 2–3s e teste |
| Notificação sync no caminho crítico | Tire para fila |
| Microserviços sem domínio claro | Volte à Fase 0 |

## Stack mínima (sugestão)

Qualquer linguagem que você já use. Se não tiver preferência:

- **Node + Fastify/Express** — rápido para API
- **Postgres**
- **RabbitMQ**
- **Docker Compose**

## Depois do lab — o que estudar

1. Padrão Outbox de verdade (tabela + publisher)
2. OpenTelemetry básico
3. Kafka (conceitos: partição, consumer group) — sem reescrever tudo
4. Um artigo/capítulo do *Building Microservices* (Sam Newman)

## Checklist do capítulo

- [ ] Escolhi a fase em que estou
- [ ] Defini stack
- [ ] Sei o critério de demo

---

**Próximo:** [10 — Perguntas de entrevista](10-entrevista.md)
