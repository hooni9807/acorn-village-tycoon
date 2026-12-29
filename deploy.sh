#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if ! command -v firebase >/dev/null; then
  firebase() { npx --yes firebase-tools@16.0.1 "$@"; }
fi
project=acorn-village-tycoon-9807
if [[ ! -e .firebase-created ]]; then
  firebase projects:create "$project" --display-name 'Acorn Village Tycoon' --non-interactive
  touch .firebase-created
fi
firebase deploy --only hosting --project "$project" --non-interactive
echo "게임 주소 https://$project.web.app"
