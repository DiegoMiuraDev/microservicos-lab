# 08 — Deploy e infraestrutura (visão)

Você não precisa virar SRE no primeiro mês. Precisa entender **o suficiente** para falar com propriedade e rodar um lab local.

## Container: a unidade prática

**Docker** empacota app + dependências em imagem.

Por que importa em microserviços?

- mesmo artefato em laptop e servidor;
- vários serviços no mesmo host sem “funcionava na minha máquina”;
- base para orquestração.

**Docker Compose** = vários containers (app, postgres, rabbit) com uma rede — ideal para estudo.

## Orquestração: Kubernetes (visão)

Kubernetes (K8s) agenda containers em cluster: réplicas, restart, service DNS, rolling update.

Em entrevista (nível saudável):

- Pod, Service, Deployment (o que são);
- por que K8s ajuda em escala/auto-heal;
- que Compose ≠ K8s (Compose é local/dev; K8s é orquestração de cluster).

Não precisa montar cluster agora.

## CI/CD

| Etapa | Ideia |
|-------|-------|
| **CI** | Em todo push: build, lint, testes, imagem Docker |
| **CD** | Entregar essa imagem num ambiente (staging/prod) |

Microserviços pedem pipelines **por serviço** (ou por pacote no monorepo), para preservar deploy independente.

## Ambientes

`local` → `staging` → `prod`

Contratos e migrations precisam ser compatíveis com **rolling deploy** (versão N e N+1 rodando juntas por alguns minutos).

## Config e segredos

- Config por ambiente (URL do broker, nome do banco).
- Segredos **fora** do Git (`.env` local, secret manager em prod).
- Nunca commitar `.env` com credenciais.

## Health checks

Endpoints `/health` (liveness) e às vezes `/ready` (pronto para tráfego: banco conectado, etc.).

Orquestrador usa isso para tirar instância doente do balanço.

## Por que X e não Y

| Tentação | Melhor |
|----------|--------|
| SSH manual em 8 VMs | Imagem + pipeline + orquestração |
| Uma pipeline só que sobe “o mundo” | Deploy por serviço |
| Segredo no código | Env / secret store |
| Skip healthcheck “porque é lab” | Coloque `/health` — vira hábito |

## O mínimo para o lab desta apostila

```
Docker Compose:
  - gateway (nginx ou serviço)
  - service-orders
  - service-payments
  - postgres (ou 2 bancos)
  - rabbitmq
```

Isso já cobre 80% do vocabulário de infra em entrevista júnior/pleno inicial.

## Checklist

- [ ] Sei o que é imagem/container
- [ ] Explico Compose vs K8s em alto nível
- [ ] Entendo rolling deploy e compatibilidade N/N+1
- [ ] `/health` faz sentido para mim

## Exercício

Liste 5 variáveis de ambiente que o serviço de Pedidos precisaria (sem inventar segredo real). Quais são config e quais seriam secret?

## Perguntas de entrevista

1. Por que containers ajudam em microserviços?
2. O que é rolling update?
3. Diferença liveness vs readiness?
4. Como versionar API durante deploy gradual?

---

**Próximo:** [09 — Roteiro prático](09-roteiro-pratico.md)
