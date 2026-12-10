# configs

모노레포 전체가 공유하는 ESLint, TypeScript 설정입니다. 여기 있는 파일을 바꾸면 **모든 앱과 패키지의 lint/타입 검사 결과가 바뀝니다.** 수정 후에는 반드시 두 앱을 모두 검증하세요 (`.claude/hooks/verify.sh --all`).

## 하위 디렉토리

| 디렉토리                   | 패키지 이름              | 내용                                                                         |
| -------------------------- | ------------------------ | ---------------------------------------------------------------------------- |
| `configs/eslint-config-js` | `@maru/eslint-config-js` | JS 기본 규칙. `javascript.js`(import 규칙 포함), `noimport.js`               |
| `configs/eslint-config-ts` | `@maru/eslint-config-ts` | TS 규칙. `typescript.js`(import 정렬 포함), `noimport.js`                    |
| `configs/eslint-config`    | `@maru/eslint-config`    | React 규칙. `react-ts.js`, `react-ts-noimport.js`, `react-js.js`, `react.js` |
| `configs/tsconfig`         | `@maru/tsconfig`         | `base.json`, `nextjs.json`(앱), `react-library.json`(패키지)                 |

## 누가 무엇을 쓰는가

| 소비처                                           | ESLint                                                           | tsconfig             |
| ------------------------------------------------ | ---------------------------------------------------------------- | -------------------- |
| `apps/admin`, `apps/user`                        | `@maru/eslint-config/react-ts-noimport` + `next/core-web-vitals` | `nextjs.json`        |
| `packages/design-system`, `hooks`, `ui`, `utils` | `@maru/eslint-config/react-ts-noimport`                          | `react-library.json` |
| `packages/icon`                                  | `@maru/eslint-config/react-ts` (import 정렬 규칙 포함)           | 없음                 |

각 워크스페이스의 `.eslintrc.*`가 이 설정을 `extends`합니다. 루트에는 ESLint 설정 파일이 없습니다.

## 핵심 규칙 (자주 걸리는 것)

- `@typescript-eslint/consistent-type-imports: error` → 타입만 가져올 때는 `import type`
- `@typescript-eslint/no-unused-vars: error`
- `react-hooks/recommended` → 훅 의존성 배열 경고. admin은 `--max-warnings 0`이므로 **경고도 실패**
- `react/jsx-curly-brace-presence: warn` → `prop={'text'}` 대신 `prop="text"`
- tsconfig `strict: true`

## 작업 시 주의

- 규칙을 끄거나 완화하는 변경은 이유를 PR에 적으세요. 개별 파일 문제는 설정을 바꾸지 말고 코드를 고치세요.
- 새 규칙 추가 시 기존 코드가 대량으로 깨질 수 있습니다. `pnpm lint` 결과를 먼저 확인하세요.
- 이 디렉토리의 설정 파일은 CommonJS(`module.exports`)입니다.
