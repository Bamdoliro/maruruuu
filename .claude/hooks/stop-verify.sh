#!/usr/bin/env bash
# Stop 훅: 실패 시 exit 2로 오류를 에이전트에게 돌려보내 고치게 한다
set -uo pipefail

input="$(cat)"
# Stop 훅이 이어서 시킨 작업이면 무한 루프 방지를 위해 통과
if [ "$(printf '%s' "$input" | jq -r '.stop_hook_active // false')" = "true" ]; then
  exit 0
fi

ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || exit 0
cd "$ROOT" || exit 0

code_changes="$(
  {
    git diff --name-only HEAD
    git ls-files --others --exclude-standard
  } | grep -E '\.(ts|tsx|js|cjs|mjs|json)$' | grep -vE '^\.claude/' | sort -u
)"
[ -z "$code_changes" ] && exit 0

state_dir="$ROOT/.claude/.cache"
mkdir -p "$state_dir"
# 마지막 통과 이후 변경이 없으면 재검증 생략
fingerprint="$(
  {
    git diff HEAD
    printf '%s\n' "$code_changes" | while IFS= read -r f; do [ -f "$f" ] && shasum "$f"; done
  } | shasum | cut -d' ' -f1
)"
[ "$(cat "$state_dir/last-pass" 2>/dev/null)" = "$fingerprint" ] && exit 0

if output="$("$ROOT/.claude/hooks/verify.sh" 2>&1)"; then
  printf '%s' "$fingerprint" >"$state_dir/last-pass"
  exit 0
fi

{
  echo "검증 실패 (lint/check-types). 아래 오류를 고친 뒤 마무리하세요."
  echo "직접 재실행: .claude/hooks/verify.sh"
  echo
  printf '%s\n' "$output" | tail -80
} >&2
exit 2
