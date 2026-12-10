---
name: pr
description: 이 레포의 PR 템플릿(📄 Summary / 🔨 Tasks / 🙋🏻 More)에 맞춰 PR을 작성한다. 사용자가 PR 생성을 요청했을 때만 사용.
---

# pr

## 사전 조건

- `.claude/hooks/verify.sh --build` 통과 (CI와 동일 기준)
- 브랜치가 푸시되어 있음 (푸시는 사용자 확인 후)

## 제목

커밋 컨벤션과 같습니다. 여러 앱에 걸치면 scope를 합쳐 씁니다: `feat(user,admin): ...`

## 본문 (`.github/PULL_REQUEST_TEMPLATE.md`)

```markdown
## 📄 Summary

> 무엇을 왜 바꿨는지 1~2문장. (closes #<이슈번호>)

<br>

## 🔨 Tasks

- `경로`: 변경 내용 (파일/모듈 단위로)

<br>

## 🙋🏻 More

**수동 검증** (테스트 러너 없음)

| 시나리오 | 결과 |
| -------- | ---- |
|          |      |

`tsc --noEmit`, `next lint` 통과 여부.

**미수행 / 배포 전 확인 필요**: 로컬에서 확인하지 못한 항목을 솔직하게 적습니다.
```

## 절차

1. `gh issue view <번호>`로 이슈의 "해야 할 일"을 확인하고 Tasks와 대조
2. `git log origin/main..HEAD`, `git diff origin/main...HEAD`로 실제 변경 확인
3. `gh pr create --base main --title ... --body ...`
4. 리뷰어는 `.github/CODEOWNERS`와 auto-assign 워크플로가 지정하므로 따로 넣지 않음
