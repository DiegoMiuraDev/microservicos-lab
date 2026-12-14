# 07 — Observabilidade

Sem observabilidade, microserviços são uma caixa-preta com Wi-Fi.

**Observabilidade** = conseguir perguntar coisas novas sobre o sistema em produção e obter resposta a partir de telemetria — não só “ter um dashboard bonito”.

## Os três pilares

| Pilar | O que é | Exemplo |
|-------|---------|---------|
| **Logs** | Eventos textuais pontuais | `order_id=… payment failed: insufficient funds` |
| **Métricas** | Números agregados no tempo | latência p95, taxa de erro, fila depth |
| **Traces** | Caminho de *uma* requisição entre serviços | Gateway → Pedidos → Pagamentos (spans) |

Os três se complementam. Trace acha *onde* está lento; log explica *por quê*; métrica alerta *que* está ruim.

## Correlation ID / Trace ID

Toda requisição ganha um id que **atravessa** os serviços (header `X-Request-Id` / `traceparent`).

Sem isso, juntar logs de 4 serviços é caça ao tesouro.

## O que logar (e o que não)

**Sim:** ids de negócio, decisão importante, erro com contexto, duração.

**Não:** senha, token, CPF completo, segredo, PII sem necessidade (e sem política).

Estruture logs (JSON) para buscar:

```json
{
  "level": "error",
  "msg": "payment_declined",
  "orderId": "ord_123",
  "traceId": "abc",
  "reason": "insufficient_funds"
}
```

## Métricas que importam (RED / USE — visão)

Para serviços orientados a request:

- **Rate** — quantas req/s
- **Errors** — % de erro
- **Duration** — latência (p50, p95, p99)

Para recursos:

- **Utilization / Saturation / Errors** (CPU, conexões, filas)

## Tracing distribuído

Cada hop cria um **span**. Juntos formam um **trace**.

Ferramentas que você vai ouvir: OpenTelemetry, Jaeger, Zipkin, Datadog, Grafana Tempo…

No lab: mesmo um log com `traceId` compartilhado já muda o jogo.

## Alertas com sinal, não ruído

Alerta bom: “taxa de erro 5xx do checkout > 2% por 5 min”.

Alerta ruim: “CPU > 70%” sem impacto ao usuário (vira fadiga).

## Por que X e não Y

| Tentação | Melhor |
|----------|--------|
| Só logar `console.log` solto | Log estruturado + nível + ids |
| Dashboard sem alerta acionável | SLO simples + alerta ligado a sintoma do usuário |
| Trace em 0% e “a gente vê depois” | Propagar correlation id desde o dia 1 do lab |

## Checklist

- [ ] Explico logs vs métricas vs traces
- [ ] Sei o que é correlation/trace id
- [ ] Entendo p95 vs média (média mente) 

## Exercício

Usuário diz: “paguei e o pedido ficou pendente”.

1. Que métrica te avisaria antes do ticket?
2. Que trace você abriria?
3. Que campos no log confirmariam a causa?

## Perguntas de entrevista

1. O que é observabilidade?
2. Diferença entre log, métrica e trace?
3. Como debugar uma falha que atravessa 5 serviços?
4. O que são percentis de latência (p95/p99)?

---

**Próximo:** [08 — Deploy e infra](08-deploy-infra.md)
