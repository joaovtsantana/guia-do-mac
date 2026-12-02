#!/bin/zsh
cd "$(dirname "$0")" || exit 1
export GUIA_PORT="${GUIA_PORT:-3000}"
/usr/bin/open -a Ollama >/dev/null 2>&1 || true

if /usr/bin/curl -fsS --max-time 1 "http://127.0.0.1:${GUIA_PORT}/" | /usr/bin/grep -q '<title>Guia do Mac</title>'; then
  /usr/bin/open "http://localhost:${GUIA_PORT}"
  echo "O Guia do Mac já estava aberto."
  exit 0
fi

npm start &
server_pid=$!

for attempt in {1..30}; do
  if /usr/bin/curl -fsS --max-time 1 "http://127.0.0.1:${GUIA_PORT}/" | /usr/bin/grep -q '<title>Guia do Mac</title>'; then
    /usr/bin/open "http://localhost:${GUIA_PORT}"
    echo "Guia do Mac iniciado. Deixe esta janela aberta ou minimizada."
    wait "$server_pid"
    exit $?
  fi
  sleep 1
done

echo "O servidor não respondeu. Confira as mensagens acima."
wait "$server_pid"
