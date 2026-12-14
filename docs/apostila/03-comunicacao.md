# 03 — Comunicação entre serviços

## Duas famílias

| Tipo | Como funciona | Exemplos | Bom para |
|------|---------------|----------|----------|
| **Síncrono** | Cliente chama e espera resposta | REST/HTTP, gRPC | Leitura, validação imediata, “preciso da resposta agora” |
| **Assíncrono** | Publica mensagem/evento e segue | RabbitMQ, Kafka, SQS | Fluxos longos, desacoplamento, picos de carga |

Regra prática: **não faça tudo síncrono**. Cadeias longas (A→B→C→D) aumentam latência e risco de cascata.

## REST / HTTP (o mais comum no início)

- Recursos (`GET /orders/123`, `POST /payments`)
- Fácil de debugar (curl, Postman)
- Stateless (idealmente)
- JSON quase ubíquo

**Cuidados:**

- Versionamento (`/v1/...` ou header)
- Timeouts obrigatórios no cliente
- Códigos HTTP com significado (4xx cliente, 5xx servidor)
- Não transformar REST em “RPC com POST em tudo” sem critério

## gRPC (visão)

- Binário (Protobuf), tipado, eficiente
- Bom para serviço↔serviço internos
- Curva um pouco maior que REST JSON
- Em entrevista: “uso quando latência/throughput e contrato forte importam”

## Mensageria: fila vs log de eventos

### Fila (ex.: RabbitMQ, SQS)

- Mensagem consumida por **um** worker (compete)
- Bom para: tarefas (“envie e-mail”, “processe pagamento”)
- Modelo: *work queue*

### Log de eventos / stream (ex.: Kafka)

- Eventos ficam no log; vários consumidores leem no próprio ritmo
- Bom para: “PedidoCriado” → estoque, e-mail, analytics
- Modelo: *pub/sub* / event streaming

## Evento vs comando

| | Comando | Evento |
|---|---------|--------|
| Intenção | “Faça X” | “X aconteceu” |
| Exemplo | `CobrarCliente` | `PagamentoAprovado` |
| Acoplamento | Quem manda conhece quem executa | Quem publica não precisa conhecer todos os ouvintes |

Preferir **eventos** quando quiser desacoplar. Usar **comandos** quando a intenção é explícita e endereçada.

## Idempotência (crítico)

Rede e brokers **podem entregar mais de uma vez**. Sempre desenhe:

- chave de idempotência (`Idempotency-Key` / `eventId`);
- “já processei este id?” → ignore / retorne o mesmo resultado.

Em entrevista, mencionar idempotência demonstra maturidade.

## Contrato entre serviços

O contrato é o que **não pode quebrar sem aviso**:

- campos obrigatórios;
- significado dos status;
- versão da API / schema do evento.

Estratégias:

- **Compatibilidade backward**: novos campos opcionais; não remova campos antigos de uma vez.
- **Consumer-driven contracts**: testes que garantem que o provedor ainda atende o consumidor.

## Por que X e não Y

| Cenário | Prefira | Por quê |
|---------|---------|---------|
| Checkout precisa saber se saldo existe *agora* | Sync (HTTP/gRPC) | Decisão imediata |
| Após pedido criado: e-mail + analytics + estoque | Async (eventos) | Desacopla e aguenta pico |
| Relatório diário | Async / batch | Não precisa tempo real |
| Cascata A→B→C síncrona | Repensar com eventos ou agregação no gateway | Latência e falha em cascata |

## Diagrama mental

```
Cliente → API Gateway → Pedidos (sync)
                           │
                           └── publica PedidoCriado ──► fila/broker
                                   ├─► Estoque
                                   ├─► Notificações
                                   └─► Analytics
```

## Checklist

- [ ] Diferencio sync vs async com exemplo
- [ ] Sei o que é idempotência e por que importa
- [ ] Evito defender “só REST” ou “só Kafka” sem contexto

## Exercício

No fluxo “transferência bancária”:

1. O que deve ser síncrono?
2. O que pode ser evento depois (`TransferenciaConcluida`)?
3. Onde entra idempotência?

## Perguntas de entrevista

1. Sync vs async — trade-offs?
2. Quando usar Kafka vs RabbitMQ (visão)?
3. O que é idempotência em APIs/mensagens?
4. Como versionar contratos entre serviços?

---

**Próximo:** [04 — Padrões essenciais](04-padroes.md)
