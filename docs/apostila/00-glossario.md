# 00 — Glossário rápido

Consulte quando um termo aparecer. Não precisa decorar tudo de uma vez.

| Termo | Em uma frase |
|-------|----------------|
| **Monólito** | Uma aplicação única: um deploy, um processo (ou poucos), um código-base. |
| **Microserviço** | Serviço pequeno, independente, com responsabilidade clara e deploy próprio. |
| **Bounded context** | Fronteira de domínio: “até aqui é o mundo de Pedidos; dali é Pagamentos”. |
| **API Gateway** | Porta de entrada única que roteia, autentica e agrega chamadas aos serviços. |
| **BFF** (Backend for Frontend) | Gateway/API sob medida para um cliente (web, mobile, app interno). |
| **Service Discovery** | Como um serviço *acha* o endereço de outro (DNS, Consul, Kubernetes, etc.). |
| **Síncrono** | Você chama e espera a resposta (ex.: HTTP/REST, gRPC). |
| **Assíncrono** | Você publica um evento/mensagem e segue; outro serviço processa depois. |
| **Mensageria** | Infra que transporta mensagens (RabbitMQ, Kafka, SQS…). |
| **Evento** | Fato que aconteceu (“PedidoCriado”); outros reagem. |
| **Idempotência** | Processar a mesma mensagem 2× não gera efeito duplicado indesejado. |
| **Database per service** | Cada serviço tem seu próprio banco; não compartilha tabelas com outro. |
| **Consistência eventual** | Dados ficam corretos *depois de um tempo*, não no mesmo instante em todos os lugares. |
| **Saga** | Sequência de passos locais + compensações para coordenar transação entre serviços. |
| **Circuit breaker** | “Disjuntor”: para de chamar um serviço que está falhando e evita cascata. |
| **Timeout** | Tempo máximo de espera antes de desistir da chamada. |
| **Retry** | Tentar de novo após falha transitória (com cuidado e backoff). |
| **Bulkhead** | Isolar recursos (threads, conexões) para uma falha não derrubar tudo. |
| **Observabilidade** | Capacidade de *entender* o sistema em produção (logs, métricas, traces). |
| **Trace / span** | Rastro de uma requisição atravessando vários serviços. |
| **Contrato de API** | Acordo estável entre consumidor e provedor (schema, versionamento). |
| **Contrato / consumer-driven** | Consumidor define o que precisa; provedor garante que não quebra. |
| **Deploy independente** | Subir o serviço A sem precisar subir o B junto. |
| **Acoplamento** | Quanto um serviço depende do outro (baixo acoplamento = bom em MS). |
| **Coesão** | Quão relacionadas estão as coisas *dentro* do serviço (alta coesão = bom). |
| **Orquestração** | Um “maestro” decide a sequência de passos. |
| **Coreografia** | Cada serviço reage a eventos; não há maestro central. |
| **DTO** | Objeto de transferência de dados entre camadas/serviços. |
| **Latency** | Tempo de resposta; em MS soma hops entre serviços. |
| **Disponibilidade** | % do tempo em que o sistema responde corretamente. |
| **SLA / SLO** | Acordo / objetivo de nível de serviço (ex.: 99,9% uptime). |

---

**Checklist**

- [ ] Sei explicar monólito vs microserviço em 30 segundos
- [ ] Entendo a diferença entre síncrono e assíncrono
- [ ] Sei o que é “consistência eventual” sem usar jargão demais

**Próximo:** [01 — O que são microserviços](01-o-que-sao-microservicos.md)
