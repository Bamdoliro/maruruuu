---
name: verify
description: 변경분을 CI와 같은 기준(lint, check-types, 필요 시 build)으로 검증한다. 코드 수정을 마쳤을 때, PR 올리기 전, "검증해줘/CI 돌려줘" 요청 시 사용.
---

# verify

CI(`.github/workflows/ci.yml`)는 PR마다 admin, user 각각에 대해 `lint → check-types → build`를 실행합니다. 로컬에서 같은 기준으로 확인합니다.

## 절차

1. 변경 기반 검사: `.claude/hooks/verify.sh`
   - `apps/admin/**` → admin, `apps/user/**` → user, `packages/**`·`configs/**`·루트 설정 → 두 앱 모두
2. 공유 패키지·설정·의존성을 바꿨거나 PR 직전이면 build까지: `.claude/hooks/verify.sh --build`
3. 전체 강제: `.claude/hooks/verify.sh --all`

## 실패 시

- admin은 `next lint --max-warnings 0`이라 **경고도 실패**입니다. 규칙을 끄지 말고 코드를 고치세요.
- `consistent-type-imports` 오류 → `import type`으로 바꾸기
- 타입 오류는 `pnpm turbo run check-types --filter=./apps/<app>`로 전체 출력을 다시 확인
- 고친 뒤 1번부터 다시 실행

## 테스트 러너가 없다는 점

자동 테스트가 없으므로 동작 확인은 수동입니다. 동작이 바뀌는 변경이면 `pnpm dev`(또는 `next dev -p <port>`)로 띄워 `curl`이나 브라우저로 확인하고, 무엇을 확인했고 무엇을 못 했는지 PR의 `🙋🏻 More`에 표로 남깁니다.
