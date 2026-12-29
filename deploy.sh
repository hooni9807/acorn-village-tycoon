#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if ! command -v firebase >/dev/null; then
  firebase() { npx --yes firebase-tools@16.0.1 "$@"; }
fi
project=acorn-village-tycoon-9807
echo "파이어베이스 연결을 확인합니다. 클라우드 셸에서 권한 요청이 뜨면 승인하세요."
if [[ -n "${CLOUD_SHELL:-}" || -n "${DEVSHELL_PROJECT_ID+x}" ]] && command -v gcloud >/dev/null; then
  gcloud projects list --limit=1 --format=none >/dev/null || true
fi
if ! projects=$(firebase projects:list --json --non-interactive); then
  echo "터미널에 표시되는 링크를 열고 인증 코드는 이 터미널에만 입력하세요."
  firebase login --no-localhost --reauth
  projects=$(firebase projects:list --json --non-interactive)
fi
existing=$(node -e 'const list=JSON.parse(require("fs").readFileSync(0,"utf8")).result;
console.log(list.some(p=>p.projectId===process.argv[1])?"yes":"no")' "$project" <<<"$projects")
if [[ "$existing" == no && ! -e .firebase-created ]]; then
  firebase projects:create "$project" --display-name 'Acorn Village Tycoon' --non-interactive
  touch .firebase-created
elif [[ "$existing" == yes && ! -e .firebase-created ]]; then
  read -r -p "이미 있는 $project 사이트에 게임을 배포할까요? (y/N) " answer
  [[ "$answer" == y ]] || exit 1
  touch .firebase-created
fi
firebase deploy --only hosting --project "$project" --non-interactive
echo "게임 주소 https://$project.web.app"
