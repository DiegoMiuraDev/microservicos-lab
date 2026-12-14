# 06 — Resiliência

Em sistemas distribuídos, **falha é normal**: timeout, rede instável, deploy, GC pause, dependency fora.

Resiliência = o sistema **continua útil** (mesmo degradado) em vez de cair em dominó.

## 1. Timeout

Sempre defina tempo máximo de espera.

Sem timeout: thread/conexão fica presa → pool esgota → seu serviço também cai.

Regra: timeout do cliente < tolerância do usuário; e menor que timeouts “pais” na cadeia.

## 2. Retry (com cuidado)

Retry ajuda em falhas **transitórias** (blip de rede).

**Não** retry cego em:

- erros 4xx de validação;
- operações não idempotentes sem chave (pode duplicar cobrança).

Use:

- **backoff exponencial** (1s, 2s, 4s…);
- **jitter** (aleatoriedade) para não thundering herd;
- limite máximo de tentativas.

## 3. Circuit breaker (disjuntor)

Se o serviço B está no chão, continuar martelando B piora tudo.

Estados típicos:

- **Closed** — normal, chama B
- **Open** — B falhou demais; falha rápido sem chamar
- **Half-open** — deixa algumas chamadas de teste; se ok, fecha de novo

Em entrevista: “evita cascata e dá tempo do dependency se recuperar”.

## 4. Bulkhead

Isola recursos: pool de conexões/threads para B separado do de C.

Se B satura o pool dele, C ainda responde.

Analogia: compartimentos estanques de navio.

## 5. Fallback e degradação graciosa

Quando Recomendações falha → mostre lista vazia / cache / default, não erro 500 na home.

Pergunte: *“o que o usuário ainda precisa conseguir fazer?”*

## 6. Rate limiting / load shedding

Protege o serviço de ser sobrecarregado (por clientes ou por si mesmo).

Melhor rejeitar cedo do que aceitar tudo e derreter.

## Ordem mental ao implementar cliente HTTP

```
1. Timeout
2. Idempotência (se retry)
3. Retry com backoff + jitter
4. Circuit breaker
5. Fallback
6. Métricas/alertas do que foi degradado
```

## Por que X e não Y

| Tentação | Melhor |
|----------|--------|
| Retry infinito | Limite + backoff + circuit breaker |
| Timeout de 60s em tudo | Timeouts curtos e realistas por operação |
| “Se falhar, 500 genérico” | Degradação quando a feature não é crítica |
| Só testar happy path | Testar timeout e dependency down |

## Checklist

- [ ] Timeout é não-negociável
- [ ] Retry só com idempotência / operação segura
- [ ] Explico circuit breaker em 1 minuto
- [ ] Sei o que é bulkhead e fallback

## Exercício

Serviço Checkout chama Pagamentos e Antifraude:

1. Se Antifraude timeout, o que fazer? (bloquear? fila? aprovar com risco?)
2. Se Pagamentos retorna 503, retry faz sentido? Quantas vezes?
3. Onde circuit breaker ajuda mais?

*(Não há resposta única — o que importa é justificar o trade-off.)*

## Perguntas de entrevista

1. O que é circuit breaker?
2. Por que retry pode ser perigoso?
3. O que é bulkhead?
4. Como evitar falha em cascata?

---

**Próximo:** [07 — Observabilidade](07-observabilidade.md)
