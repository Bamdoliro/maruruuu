#!/usr/bin/env bash
# PostToolUse 훅: lint-staged와 같은 포매팅. 실패해도 막지 않음 (검증은 stop-verify.sh 담당)
set -uo pipefail

file="$(jq -r '.tool_input.file_path // empty')"
[ -z "$file" ] || [ ! -f "$file" ] && exit 0

ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || exit 0
case "$file" in
  "$ROOT"/*) ;;
  *) exit 0 ;;
esac
case "$file" in
  */node_modules/* | */.next/* | */.turbo/*) exit 0 ;;
esac

cd "$ROOT" || exit 0
case "$file" in
  *.ts | *.tsx)
    pnpm exec eslint --fix "$file" >/dev/null 2>&1
    pnpm exec prettier --write "$file" >/dev/null 2>&1
    ;;
  *.json | *.md | *.yml | *.yaml)
    pnpm exec prettier --write "$file" >/dev/null 2>&1
    ;;
esac
exit 0
