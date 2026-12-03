#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
echo "Starting AI Company Virtual Office at http://localhost:4173 ..."
if command -v open >/dev/null 2>&1; then
  open "http://localhost:4173" >/dev/null 2>&1 &
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "http://localhost:4173" >/dev/null 2>&1 &
fi
node app/server.mjs --port 4173
