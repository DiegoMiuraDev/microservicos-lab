# 04 — Padrões essenciais

Padrões não são “coleção de buzzwords”. São soluções recorrentes para problemas reais. Aprenda o **problema → padrão → trade-off**.

## 1. API Gateway

**Problema:** cliente falar com 10 serviços (CORS, auth, URLs, agregação).

**Solução:** uma porta de entrada que:

- autentica / autoriza;
- roteia (`/orders` → serviço de pedidos);
- pode agregar respostas;
- aplica rate limit, SSL, logging.

**Trade-off:** gateway vira ponto crítico — precisa ser simples e estável. Não coloque regra de negócio pesada nele.

## 2. BFF (Backend for Frontend)

**Problema:** web e mobile precisam de payloads diferentes.

**Solução:** um “backend” por tipo de cliente, adaptando as chamadas aos microserviços.

**Trade-off:** mais um serviço para manter; evita que o mobile dependa de 8 round-trips.

## 3. Service Discovery

**Problema:** IP/porta dos serviços mudam (containers sobem e descem).

**Solução:** registro + descoberta (DNS do Kubernetes, Consul, Eureka…).

No dia a dia com Docker Compose/K8s, muito disso é DNS interno (`http://orders:3000`).

## 4. Sidecar / service mesh (visão)

**Problema:** cada serviço reimplementar mTLS, retry, metrics…

**Solução:** proxy ao lado do app (Envoy/Istio/Linkerd) cuida do tráfego.

**Para o início:** saiba que existe; não precisa montar mesh no primeiro projeto.

## 5. CQRS (visão prática)

**Problema:** modelo de escrita e de leitura têm necessidades diferentes.

**Solução:** separar **commands** (escrita) de **queries** (leitura), às vezes com bases/views diferentes.

**Trade-off:** complexidade; use quando leitura e escrita realmente divergem (não por moda).

## 6. Outbox pattern

**Problema:** “salvar no banco **e** publicar evento” sem perder mensagem se o processo cair no meio.

**Solução:** grava o evento numa tabela `outbox` na **mesma transação** do negócio; um publisher lê a outbox e envia ao broker.

**Em entrevista:** demonstra que você entende falha parcial e consistência.

## 7. Anti-Corruption Layer (ACL)

**Problema:** integrar com sistema legado sem contaminar seu domínio.

**Solução:** camada que traduz o modelo externo para o seu.

## 8. Strangler Fig

Já visto no cap. 02: extrair aos poucos, roteando tráfego do monólito para o novo serviço.

## Mapa “problema → padrão”

| Dor | Padrão |
|-----|--------|
| Cliente não deve conhecer 12 URLs | API Gateway |
| Mobile e web querem APIs diferentes | BFF |
| Perder evento após commit | Outbox |
| Extrair do monólito sem big bang | Strangler |
| Legado com modelo estranho | ACL |
| Serviço some/aparece o tempo todo | Discovery (DNS/K8s) |

## Por que X e não Y

| Tentação | Melhor caminho |
|----------|----------------|
| Gateway com toda regra de negócio | Gateway fino + serviços donos do domínio |
| Mesh no primeiro hello world | Timeouts/retries no cliente + boa observabilidade |
| CQRS “porque vi no Twitter” | Modelo simples até a dor aparecer |
| Shared library gigante entre serviços | Contratos estáveis + pouca lib compartilhada (DTOs/erros) |

## Checklist

- [ ] Explico API Gateway vs BFF
- [ ] Sei o problema que Outbox resolve
- [ ] Não confundo padrão com “obrigatório em todo projeto”

## Exercício

Desenhe (ASCII ou papel) um e-commerce com: Gateway, Pedidos, Pagamentos, Notificações. Marque onde usaria Outbox e onde a chamada seria sync.

## Perguntas de entrevista

1. Para que serve API Gateway?
2. Diferença Gateway vs BFF?
3. O que é Outbox pattern?
4. O que é service mesh (alto nível)?

---

**Próximo:** [05 — Dados e consistência](05-dados.md)
