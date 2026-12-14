# 01 — O que são microserviços

## Ideia central

Microserviços são um estilo de arquitetura em que o sistema é composto por **vários serviços pequenos e independentes**, cada um:

- com uma **responsabilidade de negócio** clara (ex.: “Pedidos”, “Pagamentos”, “Catálogo”);
- podendo ser **desenvolvido, testado e implantado** sozinho;
- comunicando-se com os outros por **rede** (HTTP, gRPC, mensagens) — não por chamada de função no mesmo processo.

Não existe tamanho mágico (“tem que ter 100 linhas”). O critério é **fronteira de domínio + autonomia de deploy**, não LOC.

## Analogia

Imagine um restaurante:

| Modelo | Como funciona |
|--------|----------------|
| **Monólito** | Um cozinheiro faz tudo: recebe pedido, corta, cozinha, embala, cobra. Se ele fica doente, o restaurante para. |
| **Microserviços** | Estações: saladas, grelha, caixa, delivery. Cada uma pode trabalhar e “escalar” (mais gente) separado. Mas precisam se coordenar — senão o pedido sai errado. |

A coordenação tem **custo**. Microserviços compram autonomia e escala **pagando** complexidade operacional.

## O que microserviços *não* são

- Não são “muitos monólitos copiados” compartilhando o mesmo banco.
- Não são obrigatoriamente “um serviço = um desenvolvedor”.
- Não são automaticamente mais rápidos ou mais baratos.
- Não resolvem código ruim — só espalham o problema pela rede.

## Benefícios (quando bem feitos)

1. **Deploy independente** — corrigir Pagamentos sem redeployar o Catálogo.
2. **Escala seletiva** — só o serviço de busca sobe 10 réplicas no Black Friday.
3. **Times paralelos** — times diferentes donos de contextos diferentes (com disciplina).
4. **Tecnologia por contexto** — em teoria, stack diferente por serviço (use com parcimônia no início).
5. **Isolamento de falha** — se bem projetado, falha em “Recomendações” não derruba “Checkout”.

## Custos (sempre existam)

1. **Rede** — latência, timeouts, serialização, falhas parciais.
2. **Dados distribuídos** — sem JOIN fácil entre serviços; consistência eventual.
3. **Operação** — logs, métricas, traces, deploy, versionamento de contratos.
4. **Debugging** — um bug atravessa 5 serviços; sem observabilidade vira inferno.
5. **Complexidade cognitiva** — mais peças no tabuleiro.

## “Microsserviço” vs “serviço”

Na prática:

- **Serviço** = processo que expõe uma API/capacidade.
- **Microserviço** = serviço com fronteira de domínio estreita + autonomia.

Em entrevista, o que importa é o **trade-off**, não o prefixo “micro”.

## Como pensar a fronteira (primeira regra)

Comece pelo **domínio**, não pela tecnologia:

- Ruim: “serviço de banco de dados”, “serviço de utils”, “serviço de controllers”.
- Bom: “serviço de Contas”, “serviço de Transferências”, “serviço de Notificações”.

Pergunta-guia: *“Se eu precisar mudar a regra de negócio X, quantos serviços eu toco?”*  
Se a resposta for “quase todos”, as fronteiras estão erradas.

## Por que X e não Y (entrevista)

| Escolha | Por quê |
|---------|---------|
| Começar monólito modular e *depois* extrair | Menos overhead operacional; fronteiras ficam claras com o tempo. |
| Extrair serviço só quando há dor real | Escala de time, deploy travado, parte do sistema precisa de stack/escala diferente. |
| Evitar “nanoserviços” cedo | Cada serviço novo é custo de rede, deploy e observabilidade. |

## Checklist

- [ ] Consigo definir microserviços sem dizer só “serviços pequenos”
- [ ] Cito pelo menos 3 benefícios e 3 custos
- [ ] Entendo que fronteira de domínio importa mais que tamanho do código

## Exercício (15 min)

Pegue um app que você conhece (e-commerce, banco digital, delivery). Liste **5 capacidades** de negócio. Marque quais *poderiam* ser serviços separados e quais *devem* ficar juntas. Justifique em uma frase cada.

## Perguntas de entrevista

1. O que são microserviços?
2. Quais problemas eles resolvem e quais criam?
3. Microserviço precisa ter um banco próprio? Por quê?
4. Quando você *não* usaria microserviços?

*(Respostas-modelo no [capítulo 10](10-entrevista.md).)*

---

**Próximo:** [02 — Monólito vs microserviços](02-monolito-vs-microservicos.md)
