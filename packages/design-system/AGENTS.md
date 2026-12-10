# design-system

## 개요

`@maru/design-system`은 색상 토큰, 타이포그래피, 전역 스타일(`GlobalStyle`)을 제공합니다. 빌드 단계가 없으며 `main`이 `index.ts` 소스를 가리키고, 앱은 `transpilePackages`로 소스를 직접 컴파일합니다.

## 주요 파일

| 파일             | 용도                                                                   |
| ---------------- | ---------------------------------------------------------------------- |
| `src/color.ts`   | 색상 토큰 객체 `color` (default export)                                |
| `src/font.ts`    | `fontGenerator()`로 만든 타이포그래피 객체 `font`                      |
| `src/global.tsx` | `GlobalStyle` — 리셋/전역 CSS를 `<style>` 태그로 주입 (`'use client'`) |
| `index.ts`       | `color`, `font`, `GlobalStyle` export                                  |

## 토큰

**color** (`src/color.ts`)

- 기본: `white`, `black`
- 회색: `gray50`, `gray100`, `gray200`, `gray250`, `gray300`, `gray400`, `gray500`, `gray600`, `gray700`, `gray750`, `gray800`, `gray850`, `gray900`
- 브랜드: `bamdoliro`, `maruDefault`, `maruHoverd`(오타 그대로 사용 중), `maruLightBlue`, `maruHigh`, `maruRow`
- 상태: `red`, `lightRed`, `green`, `lightGreen`

**font** (`src/font.ts`) — 각 값은 Emotion `css` 객체

- Display: `D1`–`D3` / Heading: `H1`–`H6` / Paragraph: `p1`–`p3`
- 기타: `context`, `caption`, `code`, `form`
- 버튼: `btn1`–`btn3`
- `fontGenerator(weight, size(rem), lineHeight(%), letterSpacing(px))`, font-family는 `'Pretendard Variable', Pretendard, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif` 고정

## 사용 예

```tsx
import { color, font } from '@maru/design-system';
import styled from '@emotion/styled';

const StyledTitle = styled.p`
  ${font.H3};
  color: ${color.gray900};
`;
```

`@maru/ui`의 `Text`는 `fontType` prop으로 `font`의 키(`keyof typeof font`)를 받습니다.

`GlobalStyle`은 두 앱의 `src/components/Provider.tsx`에서 `<GlobalStyle />`로 렌더됩니다.

## 작업 시 주의사항

- 토큰 이름을 바꾸거나 지우면 `@maru/ui`와 두 앱 전체에 영향이 갑니다. 이름 변경 전 `grep -r "color.<이름>"`으로 사용처를 확인하세요.
- `font`에 키를 추가하면 `Text`의 `fontType` 타입이 자동으로 확장됩니다.
- `GlobalStyle`은 Emotion `Global`이 아니라 문자열 CSS를 `dangerouslySetInnerHTML`로 넣는 방식입니다. `@font-face` 선언은 없습니다. Pretendard 폰트 파일은 user 앱 `src/app/layout.tsx`가 CDN에서 로드하며, admin에는 로딩 코드가 없어 폴백 폰트에 의존합니다.
- 체크박스/라디오의 `accent-color`(`#1470ff`)는 `global.tsx`에 하드코딩되어 있고 `.link` 클래스는 `color.maruDefault`를 사용합니다(`@maru/utils`의 `convertLink`가 생성하는 `<a class="link">`에 적용).
- 패키지 의존성: `@emotion/react`, `@emotion/styled`(dependencies), `react`, `react-dom`(peerDependencies). 현재 소스에서 `@emotion/styled`는 import하지 않습니다.

## 검증

테스트 러너는 없습니다. `packages/` 변경 시 `.claude/hooks/verify.sh`가 두 앱의 `lint` + `check-types`를 실행합니다.
