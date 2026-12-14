# 10 — Perguntas de entrevista (com respostas-modelo)

Use assim: **feche o material**, responda em voz alta em 1–2 minutos, depois compare. Ajuste com a *sua* experiência do lab.

Nível: base sólida de pleno; algumas puxam sênior (marcadas).

---

## Fundamentos

### 1. O que são microserviços?

**Modelo:** Estilo arquitetural em que o sistema é um conjunto de serviços com fronteira de domínio clara, deploy independente e comunicação via rede. O foco não é o tamanho do código e sim autonomia e coesão de negócio. Vêm com custo operacional e de consistência distribuída.

### 2. Monólito vs microserviços — quando cada um?

**Modelo:** Monólito (de preferência modular) para time pequeno, domínio novo, necessidade de velocidade. Microserviços quando há dor real: escala de time, deploy travado, necessidade de escala/isolamento seletivo, fronteiras já claras. Evito reescrita big bang; prefiro strangler.

### 3. O que é distributed monolith?

**Modelo:** Sistema “em serviços” que ainda compartilha banco, sobe tudo junto e tem acoplamento forte síncrono. Você paga o custo da distribuição sem ganhar a autonomia — o pior dos dois mundos.

---

## Comunicação e dados

### 4. Sync vs async — trade-offs?

**Modelo:** Sync (HTTP/gRPC) quando preciso da resposta para decidir agora; mais simples de raciocinar, mas acopla temporalmente e cria cadeias frágeis. Async (fila/evento) desacopla, aguenta pico e melhora resiliência, mas traz consistência eventual, idempotência e complexidade de fluxo.

### 5. Por que database per service?

**Modelo:** Para preservar autonomia de evolução e deploy. Banco compartilhado cria acoplamento de schema: um time quebra o outro sem passar pela API. Integração deve ser via API ou eventos, não via JOIN cross-service.

### 6. O que é consistência eventual?

**Modelo:** Garantia de que, sem novas atualizações, as réplicas/visões convergem para o mesmo estado — mas não no mesmo instante. Em microserviços é comum: pedido pago antes do estoque refletir. O desenho de UX e compensações precisa aceitar essa janela.

### 7. Explique saga. *(pleno/sênior)*

**Modelo:** Padrão para coordenar transação de negócio entre serviços com transações locais e ações de compensação se um passo falha. Pode ser orquestrada (maestro) ou coreografada (eventos). Ex.: cobrança ok + reserva de estoque falha → estorno.

### 8. O que é Outbox? *(pleno)*

**Modelo:** Persistir o evento de domínio na mesma transação do dado de negócio (tabela outbox) e publicar de forma assíncrona. Evita o buraco “commitou no banco e morreu antes de publicar no broker”.

---

## Resiliência e operação

### 9. Circuit breaker — o que resolve?

**Modelo:** Quando a dependência falha além de um limiar, abre o circuito e falha rápido sem sobrecarregar o dependency. Periodicamente testa (half-open). Evita cascata e esgotamento de recursos.

### 10. Por que retry pode ser perigoso?

**Modelo:** Em operação não idempotente, retry duplica efeito (cobrança duas vezes). Em falha não transitória, amplifica carga. Por isso: backoff, jitter, limite, e idempotency key.

### 11. Como debugar request que passa por vários serviços?

**Modelo:** Correlation/trace id propagado; traces distribuídos para achar o span lento/errado; logs estruturados com o mesmo id; métricas RED para ver se é incidente amplo. Sem isso, vira arqueologia.

### 12. O que você monitoraria num serviço de checkout?

**Modelo:** Taxa de sucesso do pagamento, latência p95 do fluxo, erros 5xx, timeouts para Pagamentos, profundidade/idade da fila de notificações, e alertas ligados a sintoma do usuário (checkout quebrado), não só CPU.

---

## Decisões e maturidade

### 13. Quando você *não* usaria microserviços?

**Modelo:** Time pequeno, produto em descoberta, sem necessidade de escala independente, sem maturidade de observabilidade/CI. Nesses casos monólito modular entrega mais valor com menos risco.

### 14. Gateway vs BFF?

**Modelo:** Gateway é porta de entrada transversal (auth, roteamento, rate limit). BFF é API sob medida para um cliente (mobile vs web), agregando/formatando. Posso ter gateway na frente e BFFs atrás, ou BFF assumindo parte do papel — depende do tamanho.

### 15. Como versionar API entre serviços? *(pleno)*

**Modelo:** Preferir evolução compatível (campos novos opcionais). Se quebra, versionar (`/v2` ou schema de evento v2) e manter overlap durante migração dos consumidores. Deploy N e N+1 precisam conviver.

### 16. Kafka vs fila (Rabbit/SQS) — visão? *(pleno)*

**Modelo:** Fila clássica: trabalho distribuído entre workers, mensagem some após consumo. Kafka: log distribuído, replay, vários consumer groups, bom para event streaming e alto throughput. Escolho pelo padrão de consumo e necessidade de retenção/replay, não por hype.

### 17. Como você extrairia um serviço de um monólito? *(sênior)*

**Modelo:** Identificar bounded context com interface clara; strangler: novo serviço + roteamento gradual; dados migrados com cuidado (dual write ou sync inicial); métricas/comparação; só então desligar o módulo antigo. Evito big bang.

### 18. O que é acoplamento temporal?

**Modelo:** A depender de outro serviço estar *up e rápido agora* (chamada sync na cadeia crítica). Async e caches locais reduzem esse acoplamento.

---

## Mini simulação (fim de estudo)

Cronometre 20 minutos e responda:

1. Desenhe (papel) pedido → pagamento → notificação.
2. Onde sync? Onde async?
3. Onde idempotência?
4. O que quebra se Pagamentos cair?
5. O que você logaria/metricaria?

Se travar, volte aos caps. 03, 05, 06 e 07.

---

## Checklist final da apostila

- [ ] Li caps 01–08
- [ ] Fiz pelo menos Fase 0–2 do roteiro (ou agendei)
- [ ] Respondi 10 perguntas em voz alta
- [ ] Consigo explicar trade-offs, não só definições

**Voltar ao índice:** [README](../../README.md)
