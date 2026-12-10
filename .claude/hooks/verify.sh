#!/usr/bin/env bash
# 변경 영향 앱만 CI와 같은 lint + check-types 실행. --all: 두 앱 모두, --build: build 포함
set -uo pipefail

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT" || exit 1

ALL=0
BUILD=0
for arg in "$@"; do
  case "$arg" in
    --all) ALL=1 ;;
    --build) BUILD=1 ;;
  esac
done

changed_files() {
  local base
  base="$(git merge-base HEAD origin/main 2>/dev/null || git merge-base HEAD main 2>/dev/null || echo HEAD)"
  {
    git diff --name-only "$base"
    git ls-files --others --exclude-standard
  } | sort -u
}

apps=()
if [ "$ALL" = 1 ]; then
  apps=(admin user)
else
  files="$(changed_files)"
  admin=0
  user=0
  while IFS= read -r f; do
    case "$f" in
      apps/admin/*) admin=1 ;;
      apps/user/*) user=1 ;;
      packages/* | configs/* | package.json | pnpm-lock.yaml | turbo.json)
        admin=1
        user=1
        ;;
    esac
  done <<<"$files"
  [ "$admin" = 1 ] && apps+=(admin)
  [ "$user" = 1 ] && apps+=(user)
fi

if [ "${#apps[@]}" = 0 ]; then
  echo "verify: 앱/패키지에 영향 있는 변경이 없어 건너뜁니다."
  exit 0
fi

filters=()
for a in "${apps[@]}"; do filters+=("--filter=./apps/$a"); done

tasks=(lint check-types)
[ "$BUILD" = 1 ] && tasks+=(build)

echo "verify: ${apps[*]} → ${tasks[*]}"
pnpm turbo run "${tasks[@]}" "${filters[@]}" --output-logs=errors-only
