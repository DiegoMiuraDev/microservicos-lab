# 02 — Monólito vs microserviços

## Comparação direta

| Dimensão | Monólito | Microserviços |
|----------|----------|---------------|
| Deploy | Um artefato (ou poucos) | Vários, independentes |
| Código | Um repositório / um processo principal | Vários repositórios ou monorepo com deploys separados |
| Dados | Um banco (comum) | Banco por serviço (ideal) |
| Comunicação | Chamada de função / módulo | Rede (HTTP, gRPC, mensagens) |
| Transação | ACID fácil (mesmo banco) | Distribuída / eventual / saga |
| Escala | Escala o “todo” | Escala partes |
| Complexidade | Mais no código | Mais na operação e integração |
| Falha | Processo cai → app cai | Falha parcial (se bem feito) |

## Monólito não é inimigo

Monólito bem estruturado (**modular / “modular monolith”**) é excelente:

- módulos claros (`orders`, `payments`, `catalog`);
- dependências só em uma direção;
- talvez schemas/schemas lógicos separados no mesmo banco;
- um deploy.

Muitas empresas grandes rodaram (e ainda rodam) monólitos com sucesso. Microserviços brilham quando o **custo de coordenação do monólito** passa a ser maior que o **custo operacional dos serviços**.

## Sinais de que o monólito está doendo

- Deploy demora horas / fila de merge gigante.
- Times se bloqueiam o tempo todo no mesmo código.
- Uma feature pequena exige rebuild/testar o sistema inteiro.
- Parte do sistema precisa de escala ou stack radicalmente diferente.
- Falhas em módulos “secundários” derrubam o core.

## Sinais de que microserviços vão doer (ou já doem)

- Time pequeno (2–3 pessoas) mantendo 15 serviços.
- Serviços compartilhando o mesmo banco e tabelas.
- Chamadas síncronas em cadeia: A→B→C→D (latência e cascata de falha).
- Sem logs/traces correlacionados.
- “Distributed monolith”: deploys ainda precisam subir tudo junto.

## Estratégia saudável: strangler fig

Não “reescrita big bang”. Em vez disso:

1. Monólito continua atendendo.
2. Extrai **uma** capacidade (ex.: Notificações).
3. Gateway/roteamento manda parte do tráfego para o novo serviço.
4. Valida, estabiliza, repete.

Isso é o padrão **Strangler Fig** (figueira estranguladora) — clássico em entrevista.

## Por que X e não Y

| Situação | Prefira | Por quê |
|----------|---------|---------|
| MVP / estudo / time pequeno | Monólito modular | Velocidade e simplicidade |
| Domínio estável + times grandes | Microserviços (gradual) | Autonomia e escala de organização |
| Precisa “parecer moderno” no LinkedIn | Monólito bem feito + 1 serviço extraído | Credibilidade > buzzword |
| Performance crítica num módulo | Extrair *esse* módulo | Escala seletiva com menos risco |

## Mapa mental de decisão (simplificado)

```
Time pequeno + domínio novo?
  → Monólito modular

Deploy/times travados + fronteiras claras?
  → Extrair 1 serviço (strangler)

Precisa de escala/isolamento forte numa parte?
  → Extrair essa parte primeiro
```

## Checklist

- [ ] Sei defender monólito modular sem soar “atrasado”
- [ ] Sei listar critérios objetivos para extrair um serviço
- [ ] Entendo o que é distributed monolith

## Exercício

Escreva um parágrafo: *“Eu começaria com X porque…”* para um banco digital fictício com: contas, transferências, extrato, notificações, antifraude. Qual extrairia primeiro e por quê?

## Perguntas de entrevista

1. Monólito vs microserviços — quando cada um?
2. O que é modular monolith?
3. O que é strangler pattern?
4. O que é distributed monolith e por que é ruim?

---

**Próximo:** [03 — Comunicação](03-comunicacao.md)
