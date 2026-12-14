# Estudos — Microserviços

Material do **zero** + lab prático **Orla Shop**.

## 1) Apostila (leia no navegador)

Versão principal: **site HTML** detalhado para iniciante (não use só os `.md`).

```bash
open docs/site/index.html
```

**Comece por:** [docs/site/como-estudar.html](docs/site/como-estudar.html)  
Capa: [docs/site/index.html](docs/site/index.html)

Cada capítulo tem: explicação lenta → analogia → “no lab” com comando → checklist → dúvidas comuns.

## 2) Lab Orla Shop (mão na massa)

```bash
cd lab
docker compose up --build
```

Depois:

```bash
curl -s -X POST http://localhost:8088/orders \
  -H 'content-type: application/json' \
  -H 'X-Request-Id: demo-1' \
  -d '{"customerName":"Lucas","amount":150,"item":"Fone Bluetooth"}'
```

Detalhes e experimentos: [lab/README.md](lab/README.md) · mapa na apostila: [docs/site/09-lab.html](docs/site/09-lab.html).

## Arquitetura do lab

```
Cliente → Nginx :8088
            ├─ /orders    → orders     → orders_db
            └─ /payments  → payments   → payments_db

orders ──HTTP sync──► payments
  └── evento OrderPaid ──► RabbitMQ ──► notifications
```

## Conceitos cobertos no código

- API Gateway + correlation id  
- Database per service  
- Sync (cobrança) vs async (e-mail)  
- Timeout / falha parcial  
- Idempotência de pagamento  
- Serviços stateless (base para escala horizontal)  
