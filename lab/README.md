# Lab Orla Shop

Projeto didático de microserviços **escalável na estrutura** (serviços stateless, bancos separados, fila, gateway).

## Conceitos que você está praticando

| Peça | Conceito |
|------|----------|
| `gateway` (Nginx) | API Gateway + `X-Request-Id` |
| `orders` | Dono do domínio Pedidos; orquestra cobrança |
| `payments` | Database per service + idempotência |
| `notifications` | Async / fora do caminho crítico |
| `rabbitmq` | Mensageria |
| `postgres` com 2 DBs | Isolamento de dados |

## Subir

```bash
cd lab
docker compose up --build
```

- API: http://localhost:8088  
- RabbitMQ UI: http://localhost:15672 (guest/guest)

## Forma mais simples (sem se perder em log)

```bash
chmod +x demo-historia.sh
./demo-historia.sh        # narra um pedido aprovado
./demo-historia.sh 1500   # narra uma recusa
```

Leia também a página da apostila: `docs/site/historia.html`.

## Fluxo via curl (quando já entender a história)

```bash
curl -s -X POST http://localhost:8088/orders \
  -H 'content-type: application/json' \
  -H 'X-Request-Id: demo-1' \
  -d '{"customerName":"Lucas","amount":150,"item":"Fone Bluetooth"}'
```

Amount **< 1000** → `PAID`. Amount **≥ 1000** → `DECLINED`.

## Experimentos (aprenda quebrando)

```bash
# 1) Payments no chão → timeout/erro em Orders
docker compose stop payments
# tente criar pedido; depois:
docker compose start payments

# 2) Notifications no chão → pedido ainda paga
docker compose stop notifications

# 3) Idempotência — mesmo Idempotency-Key não duplica cobrança
curl -s -X POST http://localhost:8088/orders \
  -H 'content-type: application/json' \
  -H 'Idempotency-Key: mesma-chave-123' \
  -d '{"customerName":"Lucas","amount":80,"item":"Cabo USB"}'
# rode de novo com a mesma key e confira GET /payments/charges

# 4) Correlation id nos logs
docker compose logs orders payments notifications | grep demo-1
```

## Escalar (ideia)

Apps são stateless. Em produção: mais réplicas atrás do load balancer.

```bash
# exemplo (lab): subir 2 instâncias de orders — requer ajuste de upstream no Nginx
docker compose up --scale orders=2
```

O próximo passo natural de escala: load balancer / K8s Service balanceando pods.

## Apostila visual

Abra `docs/site/index.html` no navegador.
