#!/bin/bash
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Node.js가 설치되어 있지 않습니다. README 1단계를 먼저 진행하세요."; read; exit 1; }
[ -f .env ] || cp .env.example .env
(sleep 1; open http://localhost:3000) &
node server.js
