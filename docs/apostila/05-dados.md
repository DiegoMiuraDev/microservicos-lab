# 05 — Dados e consistência

## Regra de ouro: database per service

Cada microserviço é **dono** dos seus dados. Outros serviços **não** leem/escrevem nas tabelas dele.

| Pode | Não pode |
|------|----------|
| Pedidos consulta *sua* base de pedidos | Pedidos fazer `JOIN` na tabela de usuários do serviço de Contas |
| Pedidos chamar API de Contas ou ouvir evento `UsuarioCriado` | Compartilhar um banco “porque é mais fácil” |

**Por quê?** Banco compartilhado = acoplamento oculto = deploy independente morre.

## Como ler dados de outro contexto?

1. **Chamada sync** na hora (API) — simples, aumenta acoplamento temporal.
2. **Cópia local** atualizada por eventos — desacopla leitura; aceita atraso.
3. **Composição no Gateway/BFF** — agrega respostas para o cliente.

## Consistência: ACID vs eventual

No monólito, `BEGIN TRANSACTION` em várias tabelas é trivial.

Entre serviços, **não há** transação ACID global barata. Você escolhe:

- **Consistência forte local** (dentro do serviço);
- **Consistência eventual** entre serviços (depois de eventos/replicação, o mundo “bate”).

Exemplo: Pedido marcado como `PAGO` e estoque ainda por 200ms em `RESERVADO` → depois sincroniza.

## Saga

Saga coordena um fluxo de negócio em vários serviços com **passos locais** + **compensações** se algo falhar.

Exemplo — criar pedido:

1. Pedidos: cria pedido `PENDENTE`
2. Pagamentos: cobra
3. Estoque: reserva
4. Se estoque falhar → Pagamentos **estorna** (compensação) e Pedidos vira `CANCELADO`

### Orquestração vs coreografia

| | Orquestração | Coreografia |
|---|--------------|-------------|
| Quem manda | Um orquestrador (serviço/workflow) | Cada serviço reage a eventos |
| Visibilidade | Fluxo centralizado, mais fácil de ver | Mais desacoplado, fluxo espalhado |
| Risco | Orquestrador pode virar “deus” | Difícil debugar a dança toda |

**Iniciante:** orquestração explícita (mesmo que simples) costuma ser mais fácil de raciocinar.

## Idempotência + outbox (de novo, porque importa)

- Publicar evento *depois* do commit sem outbox → risco de perder evento.
- Consumir evento duas vezes sem idempotência → cobrança duplicada.

## Modelagem: não compartilhe entidades

“Usuário” no serviço de Contas ≠ “ClienteResumo” no serviço de Pedidos.

Pedidos pode guardar `customerId` + nome em cache local, sem ser o dono do cadastro completo.

## Por que X e não Y

| Tentação | Melhor |
|----------|--------|
| Um Postgres para todos “só no início” | Schemas/bancos separados desde o lab — treina o músculo certo |
| 2PC (two-phase commit) em tudo | Saga + eventual consistency na maioria dos casos de negócio |
| Duplicar *todo* o modelo do outro serviço | Duplicar só o necessário para leitura |

## Checklist

- [ ] Explico database per service sem hesitar
- [ ] Consistência eventual com exemplo concreto
- [ ] Saga: passos + compensação
- [ ] Diferença orquestração vs coreografia

## Exercício

Fluxo “transferência entre contas” em 2 serviços (Contas Débito / Contas Crédito — ou Contas + Ledger):

1. Desenhe a saga (passos + compensações).
2. Onde a consistência é eventual?
3. O que acontece se a mensagem de crédito chegar 2 vezes?

## Perguntas de entrevista

1. Por que não compartilhar banco entre microserviços?
2. O que é consistência eventual?
3. Explique saga com exemplo.
4. Orquestração vs coreografia?

---

**Próximo:** [06 — Resiliência](06-resiliencia.md)
