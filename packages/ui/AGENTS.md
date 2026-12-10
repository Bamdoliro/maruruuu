# ui

## 개요

`@maru/ui`는 두 앱이 공유하는 Emotion 기반 React UI 컴포넌트 패키지입니다. `@maru/design-system`(토큰), `@maru/hooks`, `@maru/icon`, `@maru/utils`(`flex`, `formatTime`)를 조합합니다. 빌드 단계 없이 `index.ts` 소스를 그대로 export합니다.

## 구조

`src/{폴더}/{Component}.tsx`에 컴포넌트를 default export로 두고 `index.ts`에서 이름을 붙여 재export합니다. 전체 export 목록은 `index.ts`가 기준입니다.

| 폴더          | `index.ts` export                                                                                  | 비고                                                                                |
| ------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `Button/`     | `Button`, `TextButton`, `UnderlineButton`, `type ButtonStyleType`                                  | `Button.style.ts`(스타일 맵), `Button.type.ts`(타입)                                |
| `Input/`      | `Input`, `SearchInput`, `CellInput`, `ButtonInput`, `PreviewInput`, `CheckInput`, `TimeLimitInput` | `Input.type.ts`의 `InputProps`를 공유. `FormInput`, `ConditionalMessage`는 미export |
| `CheckBox/`   | `CheckBox`                                                                                         |                                                                                     |
| `Radio/`      | `Radio`                                                                                            |                                                                                     |
| `RadioGroup/` | `RadioGroup`                                                                                       |                                                                                     |
| `Dropdown/`   | `Dropdown`, `SubDropdown`                                                                          | `useBooleanState`, `useOutsideClick` 사용                                           |
| `Textarea/`   | `Textarea`                                                                                         | 폴더 내 `ConditionalMessage`는 미export                                             |
| `Table/`      | `Th`, `Td`                                                                                         | `Table.type.ts`(`TableProps`, `TableStyleType`)                                     |
| `Flex/`       | `Row`, `Column`                                                                                    | `Flex.type.ts`(`FlexProps`)                                                         |
| `Text/`       | `Text`                                                                                             | `fontType: keyof typeof font`                                                       |
| `Modal/`      | `Modal`                                                                                            |                                                                                     |
| `Confirm/`    | `Confirm`                                                                                          |                                                                                     |
| `Toast/`      | `Toast`                                                                                            | 상태는 `@maru/hooks`의 `useToast`, 렌더는 앱 `Provider.tsx`                         |
| `Loader/`     | `Loader`                                                                                           | `react-spinners/ClipLoader`                                                         |
| `Switch/`     | `Switch`                                                                                           |                                                                                     |

## 컨벤션

- 스타일은 `@emotion/styled`의 `styled.*`로 파일 하단에 `Styled{Name}`으로 정의하고, 변형은 `@emotion/react`의 `css` 맵으로 나눕니다(예: `Button.style.ts`의 `getButtonStyle[styleType]`).
- variant 값은 대문자 문자열 유니온입니다. 예: `ButtonStyleType` = `'PRIMARY' | 'SECONDARY' | 'TERTIARY' | 'QUATERNARY' | 'DELETE' | 'DISABLED' | 'WARNING'`, `ButtonSize` = `'LARGE' | 'MEDIUM' | 'SMALL'`, `ButtonIcon` = `'NONE' | 'ADD_ICON' | 'SHORTCUTS_ICON' | 'CLIP_ICON'`.
- 동적 레이아웃 값(`width`, `gap`, `color` 등)은 `style` prop으로 넘기고, 고정 스타일만 styled 템플릿에 둡니다.
- 레이아웃은 `@maru/utils`의 `flex({ ... })`를 styled 템플릿 안에서 사용합니다.

`apps/user/src/components/main/NoticeModal/NoticeModal.tsx`에서 발췌:

```tsx
<Row justifyContent="space-between" alignItems="center">
  <Text fontType="H2" color={color.gray900}>
    원서제출 관련 공지사항입니다.
  </Text>
  <IconClose onClick={onClose} color={color.gray600} width={36} height={36} cursor="pointer" />
</Row>
...
<Row justifyContent="flex-end" gap={12}>
  <Button size="SMALL" styleType="SECONDARY" width={180} onClick={handleSuppressAndClose}>
    하루 동안 보지 않기
  </Button>
  <Button size="SMALL" styleType="PRIMARY" width={88} onClick={handleConfirm}>
    보러가기
  </Button>
</Row>
```

## 새 컴포넌트 추가

1. `src/{Name}/{Name}.tsx` 작성, default export (props 타입이 여러 파일에서 공유되면 `{Name}.type.ts`로 분리)
2. `index.ts`에 `export { default as {Name} } from './src/{Name}/{Name}';` 추가
3. 공유 타입을 외부에 노출해야 하면 `export type { ... }`로 함께 export

## 작업 시 주의사항

- **props는 명시적으로 구조분해해서 필요한 것만 하위 요소로 전달합니다.** 예를 들어 `Button`은 `ButtonHTMLAttributes`를 타입으로 받지만 `onClick`, `style`, `disabled` 외의 속성(`type` 등)은 버튼에 전달하지 않고, `Text`도 `className`/`onClick`을 버립니다. 새 prop을 추가할 때 타입만 넓히고 전달을 빠뜨리지 않도록 하세요(`TimeLimitInput`이 `value`를 전달하지 않던 버그가 최근 수정됨).
- `Button`은 `styleType === 'DISABLED'`이면 자동으로 `disabled`가 됩니다. 비활성화가 필요한 입력 컴포넌트(`ButtonInput`, `TimeLimitInput`)는 `disabled` prop을 사용합니다.
- 앱 일부가 `@maru/ui/src/...`를 직접 import합니다(admin `FairForm`의 `FormInput`, user `NoticeModal`/`VolunteerModal`의 `Row`/`Column`/`Text`/`Button`). 파일 경로를 옮기거나 이름을 바꾸면 이 import도 함께 수정해야 합니다.
- 이 패키지에는 `'use client'` 지시어가 없습니다. 앱에서 클라이언트 컴포넌트 안에서 사용하세요.
- `Toast`의 `onClose` prop은 타입에만 있고 컴포넌트 내부에서 사용하지 않습니다. 제거는 `useToast`의 타이머가 처리합니다.
- 의존 방향은 `ui` → `design-system`, `hooks`, `icon`, `utils`만 허용됩니다. 다른 패키지가 `@maru/ui`를 import하면 순환이 생깁니다.
- 의존성: `@emotion/react`, `@emotion/styled`, `react-spinners`, `@types/react-datepicker`, `@maru/*` 4개(dependencies), `react`, `react-dom`(peerDependencies). `@types/react-datepicker`는 현재 소스에서 사용하지 않습니다.

## 검증

테스트 러너는 없습니다. `packages/` 변경 시 `.claude/hooks/verify.sh`가 두 앱의 `lint` + `check-types`를 실행합니다.
