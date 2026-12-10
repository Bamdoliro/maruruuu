# hooks

## 개요

`@maru/hooks`는 앱과 `@maru/ui`가 공유하는 React 훅 모음입니다. 빌드 단계 없이 `index.ts` 소스를 그대로 export합니다.

## 주요 파일

| 파일                      | export                              | 시그니처 / 반환값                                                                                                                |
| ------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `src/useBooleanState.ts`  | `useBooleanState`                   | `(initialValue?) => { value, setValue, setTrue, setFalse, toggle }`                                                              |
| `src/useAuthState.tsx`    | `useAuthState`, `AuthStateProvider` | Context 기반. `useAuthState() => { isLoggedIn, setIsLoggedIn }`, Provider 밖에서 호출하면 throw. `'use client'`                  |
| `src/useDebounceInput.ts` | `useDebounceInput`                  | `({ initialValue = '', debounceTimeout = 150 }) => { value, setValue, onChange, debouncedValue }` (`es-toolkit/compat` debounce) |
| `src/useInterval.ts`      | `useInterval`                       | `(callback, number \| { delay: number \| null; trailing?: boolean })` — `delay: null`이면 정지                                   |
| `src/useOutsideClick.ts`  | `useOutsideClick`                   | `(callback) => ref` (`RefObject<HTMLDivElement>`), `mousedown` 기준                                                              |
| `src/useToast.ts`         | `useToast`                          | `() => { toasts, toast, removeToast, clearToasts }`, `toast(message, type = 'SUCCESS', device = 'COMPUTER', duration = 3000)`    |
| `index.ts`                | 위 항목 export                      |                                                                                                                                  |

## 앱에서의 사용

두 앱의 `src/components/Provider.tsx`가 `JotaiProvider` → `AuthStateProvider initialLoggedIn={...}` 순으로 감싸고, `useToast().toasts`를 `@maru/ui`의 `Toast`로 렌더합니다.

```tsx
const { toast } = useToast();
toast('입력한 일정을 다시 확인해주세요.', 'ERROR');

const { isLoggedIn } = useAuthState();
```

`@maru/ui` 내부 사용처: `Dropdown`/`SubDropdown`(`useBooleanState`, `useOutsideClick`), `PreviewInput`(`useBooleanState`), `TimeLimitInput`(`useInterval`).

## 새 훅 추가

1. `src/use{Name}.ts`(JSX가 있으면 `.tsx`)에 작성하고 default export
2. `index.ts`에 `export { default as use{Name} } from './src/use{Name}';` 추가
3. Context/`createContext`처럼 클라이언트 전용 API를 쓰면 파일 상단에 `'use client'`

## 작업 시 주의사항

- **`useToast`의 상태는 모듈 최상단 Jotai atom(`toastListAtom`)입니다.** 앱이 `JotaiProvider`로 감싸므로 그 스토어에 저장됩니다. `jotai`는 이 패키지와 두 앱이 모두 `^2.20.3`으로 의존하며, 인스턴스가 둘로 갈라지면 Provider의 스토어를 찾지 못해 상태가 조용히 분리됩니다. 버전 변경 시 `pnpm why -r jotai`로 단일 인스턴스인지 확인하세요.
- `useToast`의 자동 제거 타이머는 호출한 컴포넌트 인스턴스의 ref에 저장됩니다. `ToastType`(`'ERROR' | 'SUCCESS'`), `DeviceType`(`'MOBILE' | 'COMPUTER'`)은 파일 내 export이지만 `index.ts`에서는 재export하지 않습니다.
- `useOutsideClick`은 `callback`이 바뀔 때마다 리스너를 다시 등록하므로 `useCallback`으로 안정화된 함수를 넘기는 것이 좋습니다.
- 의존성: `jotai`, `es-toolkit`(dependencies), `react`(peerDependency).

## 검증

테스트 러너는 없습니다. `packages/` 변경 시 `.claude/hooks/verify.sh`가 두 앱의 `lint` + `check-types`를 실행합니다.
