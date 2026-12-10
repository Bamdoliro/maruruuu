@AGENTS.md

## Claude Code 하네스 (`.claude/`)

| 구성                            | 동작                                                                                    |
| ------------------------------- | --------------------------------------------------------------------------------------- |
| `hooks/guard.sh` (PreToolUse)   | `.env*`, `pnpm-lock.yaml`, `node_modules`, `.next`, 생성 파일 수정 차단                 |
| `hooks/format.sh` (PostToolUse) | 수정한 파일에 `eslint --fix` + `prettier --write` (lint-staged와 동일)                  |
| `hooks/stop-verify.sh` (Stop)   | 턴 종료 전 변경 영향 앱만 `lint` + `check-types`. 실패하면 오류를 돌려받아 고친 뒤 종료 |
| `hooks/verify.sh`               | 위 검증 스크립트. 직접 실행 가능 (`--all`, `--build`)                                   |
| `skills/verify, commit, pr`     | CI 기준 검증, 커밋 컨벤션, PR 템플릿 절차                                               |

개인 설정은 `.claude/settings.local.json`에 두세요 (git 무시됨).
