#!/bin/bash
# Manda uma notificação para todos que ativaram os avisos de um festival.
# Uso: CHAVE=... ./enviar-aviso.sh up19 "Título" "Texto"
set -e
F="$1"; T="$2"; X="$3"
[ -z "$CHAVE" ] || [ -z "$F" ] || [ -z "$T" ] && { echo 'Uso: CHAVE=... ./enviar-aviso.sh <festival> "Título" "Texto"'; exit 1; }
python3 -c 'import json,sys; print(json.dumps({"f":sys.argv[1],"titulo":sys.argv[2],"texto":sys.argv[3]}))' "$F" "$T" "$X" | \
  curl -s -X POST "https://festoff-relatorio.festoff.workers.dev/enviar?k=$CHAVE" --data-binary @-
echo
