#!/usr/bin/env bash
# Pubblica la pagina su GitHub Pages: build di main e caricamento sul ramo gh-pages.
# Uso: npm run deploy   (dalla cartella del progetto, con main già caricato su GitHub)
set -euo pipefail

cd "$(dirname "$0")/.."
PROJECT_DIR="$(pwd)"
REMOTE_URL="$(git remote get-url origin)"
COMMIT="$(git rev-parse --short HEAD)"

if [ -n "$(git status --porcelain)" ]; then
  echo "Ci sono modifiche non salvate in un commit: fai prima commit e push di main." >&2
  exit 1
fi

npm test
npm run build

OUT="$(mktemp -d)"
trap 'rm -rf "$OUT"' EXIT
cp -R dist/. "$OUT"/
touch "$OUT/.nojekyll"   # niente Jekyll: i file escono così come sono

cd "$OUT"
git init -q -b gh-pages
git config user.name "$(git -C "$PROJECT_DIR" config user.name)"
git config user.email "$(git -C "$PROJECT_DIR" config user.email)"
git add -A
git commit -qm "deploy: pagina pubblicata da main@${COMMIT}"
git push -q -f "$REMOTE_URL" gh-pages

echo "Pubblicato main@${COMMIT}. Tra un paio di minuti è online su GitHub Pages."
