---
name: commit
description: 이 레포의 커밋 컨벤션(type(scope): 한국어 메시지)에 맞게 변경을 나눠 커밋한다. 사용자가 커밋을 요청했을 때만 사용.
---

# commit

## 규칙 (`.husky/commit-msg`가 강제)

```
<type>(<scope>): <한국어 메시지>
```

- type: `feat` `fix` `refactor` `chore` `docs` `test` `style` `perf` `ci` `build`
- scope(선택): `admin` `user` `common` — 두 앱/공유 패키지에 걸치면 `common`
- 메시지는 한국어, 무엇을 왜 바꿨는지 한 줄. 마침표 없음
- 예: `fix(admin): 2차 전형 점수 업로드 에러 메시지 처리 및 중복 업로드 방지`

## 브랜치

- 이슈 단위: `feat/#<이슈번호>`, `fix/#<이슈번호>`, `chore/#<이슈번호>`
- `main`에 직접 커밋하지 않습니다. 현재 브랜치가 다른 이슈용이면 사용자에게 확인합니다.

## 절차

1. `git status`, `git diff`로 변경 확인. `.env*`, 비밀값이 섞였는지 확인
2. 앱별·의미별로 나눌 수 있으면 나눠서 커밋 (예: user 변경 → admin 변경 → 공통 리팩터)
3. `pre-commit`이 lint-staged(eslint --fix, prettier)를 실행합니다. 실패하면 고친 뒤 **새 커밋**으로 다시 시도 (`--no-verify`, `--amend` 금지)
4. 푸시는 사용자가 요청할 때만
