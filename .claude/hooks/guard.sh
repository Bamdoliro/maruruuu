#!/usr/bin/env bash
# PreToolUse 훅: 직접 수정하면 안 되는 파일 차단
set -uo pipefail

file="$(jq -r '.tool_input.file_path // empty')"
[ -z "$file" ] && exit 0

reason=""
case "$file" in
  */.env | */.env.*) reason="환경 변수 파일은 에이전트가 수정하지 않습니다. 필요한 값은 사용자에게 요청하세요." ;;
  */pnpm-lock.yaml) reason="pnpm-lock.yaml은 직접 수정하지 말고 pnpm add/remove/install로 갱신하세요." ;;
  */node_modules/* | */.next/* | */.turbo/*) reason="생성/설치 산출물입니다. 소스를 수정하세요." ;;
  */next-env.d.ts | */tsconfig.tsbuildinfo) reason="Next/TS가 생성하는 파일입니다." ;;
esac

if [ -n "$reason" ]; then
  echo "차단됨: $file — $reason" >&2
  exit 2
fi
exit 0
