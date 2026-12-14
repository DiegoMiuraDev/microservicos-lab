#!/usr/bin/env bash
# Conta a história de UM pedido em português — sem despejar logs.
# Uso: ./demo-historia.sh
#      ./demo-historia.sh 1500    # para ver recusa

set -euo pipefail
API="${API:-http://localhost:8088}"
AMOUNT="${1:-150}"
RID="historia-$(date +%s)"
TMP="$(mktemp)"

cleanup() { rm -f "$TMP"; }
trap cleanup EXIT

echo ""
echo "════════════════════════════════════════════"
echo "  HISTÓRIA DE UM PEDIDO (Orla Shop)"
echo "════════════════════════════════════════════"
echo ""
echo "1) Você (cliente) chega na porta da loja."
echo "   Porta = API Gateway → $API"
echo "   Crachá de acompanhamento: $RID"
echo ""
echo "2) Você pede um item no valor de R\$ $AMOUNT."
echo "   O gateway encaminha para o serviço de PEDIDOS."
echo ""

HTTP=$(curl -s -o "$TMP" -w "%{http_code}" -X POST "$API/orders" \
  -H 'content-type: application/json' \
  -H "X-Request-Id: $RID" \
  -d "{\"customerName\":\"Lucas\",\"amount\":$AMOUNT,\"item\":\"Fone Bluetooth\"}")

eval "$(node -e "
const d = JSON.parse(require('fs').readFileSync('$TMP','utf8'));
const p = d.payment || {};
const esc = (s) => String(s ?? '').replace(/'/g, \"'\\\\''\");
console.log('O_STATUS=' + JSON.stringify(d.status || ''));
console.log('O_ID=' + JSON.stringify(d.orderId || ''));
console.log('P_STATUS=' + JSON.stringify(p.status || ''));
console.log('P_ID=' + JSON.stringify(p.paymentId || ''));
console.log('ERR=' + JSON.stringify(d.error || ''));
")"

echo "3) Pedidos anota o pedido e pergunta ao serviço de PAGAMENTOS"
echo "   (ligação HTTP — Pedidos ESPERA a resposta). Isso é SYNC."
echo "   HTTP status da API: $HTTP"
echo ""

if [[ "$O_STATUS" == "PAID" ]]; then
  echo "4) Pagamentos: APROVADO ($P_STATUS). Cobrança: $P_ID"
  echo "   Pedidos marca o pedido como PAGO. Pedido: $O_ID"
  echo ""
  echo "5) Pedidos deixa um bilhete na caixa de correio (fila):"
  echo "   “Pedido pago — avisa o cliente.”"
  echo "   Pedidos NÃO espera o e-mail. Isso é ASYNC."
  echo ""
  echo "6) Notificações lê o bilhete e “envia o e-mail” (no lab = registro)."
  echo ""
  echo "✓ Final: pedido PAGO. Você já tem a resposta; o e-mail pode atrasar um pouco."
elif [[ "$O_STATUS" == "DECLINED" ]]; then
  echo "4) Pagamentos: RECUSADO ($P_STATUS)."
  echo "   (No lab: valores >= 1000 são recusados de propósito.)"
  echo "   Pedido: $O_ID"
  echo ""
  echo "5) Sem pagamento aprovado → não manda bilhete de e-mail."
  echo ""
  echo "✓ Final: pedido RECUSADO."
elif [[ "$O_STATUS" == "FAILED" ]]; then
  echo "4) A conversa com Pagamentos falhou (timeout / serviço no chão)."
  echo "   Erro: ${ERR:-desconhecido}"
  echo "   Pedido: $O_ID"
  echo ""
  echo "✓ Final: pedido FAILED."
else
  echo "4) Resposta inesperada:"
  cat "$TMP"
  echo ""
fi

echo ""
echo "────────────────────────────────────────────"
echo "Desenho mental (guarde este):"
echo ""
echo "  Você → Gateway → Pedidos ⇄ Pagamentos   (espera resposta)"
echo "                     │"
echo "                     └→ fila → Notificações (não espera)"
echo "────────────────────────────────────────────"
echo ""
