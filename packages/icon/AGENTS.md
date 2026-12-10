# icon

## 개요

`@maru/icon`은 SVG 아이콘 React 컴포넌트 모음입니다. 빌드 단계 없이 `index.ts` 소스를 그대로 export합니다. 현재 아이콘은 43개이며 전체 목록은 `index.ts`를 참고하세요.

## 구조

- `src/Icon{Name}.tsx` — 아이콘 하나당 파일 하나, default export
- `index.ts` — `export { default as Icon{Name} } from './src/Icon{Name}';` 형식으로 모두 나열
- 의존성: `react`(peerDependency)만 있음

## 컴포넌트 형태

모든 아이콘은 같은 형태입니다.

```tsx
import type { SVGProps } from 'react';
import React from 'react';

const IconAdd = (props: SVGProps<SVGSVGElement>) => {
  return (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path d="..." fill="currentColor" />
    </svg>
  );
};

export default IconAdd;
```

## 사용 예

```tsx
import { color } from '@maru/design-system';
import { IconArrowRight, IconCheckCircle } from '@maru/icon';

<IconArrowRight width={22} height={22} color={color.gray900} />
<IconCheckCircle width={64} height={64} />
```

`width`/`height`는 svg에 기본값이 없으므로 사용처에서 지정합니다.

## 작업 시 주의사항

- **`color` prop이 먹지 않는 아이콘이 있습니다.** `currentColor`를 쓰는 아이콘(예: `IconAdd`, `IconArrow*`, `IconClose`, `IconSearch`)만 `color`로 색이 바뀝니다. `IconCalendar`, `IconCheckCircle`, `IconCancelCircle`, `IconLoader`, `IconUpload`, `IconRound*` 등 절반 이상은 `fill`이 hex로 하드코딩되어 있습니다(`grep -L currentColor src/*.tsx`로 확인). 색을 바꿔야 하면 해당 아이콘의 `path`를 `currentColor`로 바꾸되, 기존 사용처의 색이 달라지지 않는지 확인하세요.
- 새 아이콘 추가: `src/Icon{Name}.tsx`를 위 형태로 만들고(`viewBox` 유지, svg의 `width`/`height`는 제거, `{...props}` 전달) `index.ts`에 export를 추가합니다. 단색 아이콘은 `fill="currentColor"`로 두세요.
- 이름은 `Icon` + PascalCase입니다. 과거 `IconCalender` → `IconCalendar` 오타 수정 이력이 있으니 철자를 확인하세요.

## 검증

테스트 러너는 없습니다. `packages/` 변경 시 `.claude/hooks/verify.sh`가 두 앱의 `lint` + `check-types`를 실행합니다.
