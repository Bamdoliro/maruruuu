# utils

## 개요

`@maru/utils`는 포맷팅/보안 헬퍼 함수와 Emotion `flex` 스타일 헬퍼를 제공합니다. 빌드 단계 없이 `index.ts` 소스를 그대로 export합니다.

## 주요 파일

| 파일                                 | 시그니처                                                                 | 동작                                                                                                                           |
| ------------------------------------ | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `functions/formatTime.ts`            | `(time: number) => string`                                               | 초 단위 숫자를 `MM:SS`로 변환 (`TimeLimitInput` 카운트다운)                                                                    |
| `functions/formatCreatedAt.ts`       | `(createdAt: string) => string`                                          | `2024년 3월 21일 14:05` 형식                                                                                                   |
| `functions/formatPostedAt.ts`        | `(postedAt: string) => string`                                           | `2024.03.21` 형식                                                                                                              |
| `functions/convertLink.ts`           | `(content: string) => string`                                            | URL을 `<a class="link" target="_blank" rel="noopener noreferrer">`로, `\n`을 `<br />`로 바꾼 HTML 문자열 반환 (DOMPurify)      |
| `functions/isCrossOriginMutation.ts` | `(method: string, headers: Headers) => boolean`                          | 교차 출처 변경 요청이면 `true` (CSRF 방어, 두 앱 `middleware.ts`에서 사용)                                                     |
| `styles/flex.ts`                     | `({ flexDirection?, justifyContent?, alignItems? }) => SerializedStyles` | `display: flex`와 주어진 속성을 담은 Emotion `css` 반환                                                                        |
| `index.ts`                           |                                                                          | 위 6개를 모두 named export (`convertLink`, `formatCreatedAt`, `formatPostedAt`, `formatTime`, `isCrossOriginMutation`, `flex`) |

## 사용 예

```tsx
import { convertLink, formatCreatedAt, flex } from '@maru/utils';

<Text fontType="p3" color={color.gray750}>
  {formatCreatedAt(updatedAt)}
</Text>
<Content dangerouslySetInnerHTML={{ __html: convertLink(noticeDetailDta?.content ?? '') }} />

const StyledButton = styled.button`
  ${flex({ alignItems: 'center', justifyContent: 'center' })}
`;
```

## 새 함수 추가

1. `functions/{name}.ts`에 작성하고 default export (스타일 헬퍼는 `styles/`)
2. `index.ts`에 `export { default as {name} } from './functions/{name}';` 추가

## 작업 시 주의사항

- **Next.js 미들웨어에서는 배럴(`@maru/utils`)을 import하지 말고 파일을 deep import합니다.** 배럴은 `flex`(`@emotion/react`)와 `convertLink`(`dompurify`)를 함께 끌어오므로 edge 미들웨어 번들에 불필요한 의존성이 들어갑니다. 두 앱의 `src/middleware.ts`는 의도적으로 다음과 같이 씁니다.

  ```ts
  import isCrossOriginMutation from '@maru/utils/functions/isCrossOriginMutation';
  ```

  따라서 `functions/isCrossOriginMutation.ts`는 경로·default export를 유지하고 외부 의존성 없이 순수하게 두어야 합니다. 미들웨어에서 쓸 함수를 새로 만들 때도 같은 규칙을 따르세요.

- `isCrossOriginMutation` 판정 순서: `GET`/`HEAD`/`OPTIONS`는 항상 `false` → `sec-fetch-site`가 있으면 `same-origin`/`none`이 아닐 때 `true` → 없으면 `origin` 헤더의 host가 `host` 또는 `x-forwarded-host`와 다를 때 `true` (`origin`이 없으면 `false`, 파싱 실패 시 `true`).
- `convertLink`는 `typeof window === 'undefined'`(서버)에서는 DOMPurify sanitize를 건너뛰고 변환된 HTML을 그대로 반환합니다. `dangerouslySetInnerHTML`에 넣는 결과는 클라이언트에서 렌더될 때만 sanitize됩니다.
- 날짜 포맷 함수는 `new Date()`의 로컬 시간 기준이며 타임존을 따로 처리하지 않습니다.
- `flex`는 함수입니다. 넘기지 않은 속성은 빈 값으로 출력됩니다.
- 의존성: `@emotion/react`, `@emotion/styled`, `dompurify`(dependencies), `react`, `react-dom`(peerDependencies). `@emotion/styled`는 현재 소스에서 사용하지 않습니다.

## 검증

테스트 러너는 없습니다. `packages/` 변경 시 `.claude/hooks/verify.sh`가 두 앱의 `lint` + `check-types`를 실행합니다.
