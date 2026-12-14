# user

부산소프트웨어마이스터고등학교 입학전형 시스템의 학생용 Next.js 14(App Router) 앱입니다. 원서 작성·제출, 1차/최종 합격 결과 확인, 입학 등록 안내(온라인 제출 없음), 공지사항/FAQ, 입학설명회 신청, 성적 모의계산을 제공합니다.

## 주요 파일

| 파일                                   | 용도                                                                                           |
| -------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `next.config.js`                       | `/api/:path*` → `${NEXT_PUBLIC_BASE_URL}/:path*` rewrite, 보안 헤더, `transpilePackages`       |
| `src/middleware.ts`                    | `/api/:path*`, `/session/clear`의 교차 출처 변경 요청을 403으로 차단                           |
| `src/apis/instance/instance.ts`        | Axios 인스턴스 `maru` (`baseURL: '/api'`, `withCredentials`), 401 시 토큰 재발급 인터셉터      |
| `src/apis/instance/session.ts`         | `clearStaleSession`, `SESSION_EXPIRED_EVENT`, `notifySessionExpired`                           |
| `src/app/session/clear/route.ts`       | `POST` 시 `AUTH_COOKIES`(HttpOnly 토큰 쿠키) 삭제                                              |
| `src/app/layout.tsx`                   | 쿠키 존재 여부로 `initialLoggedIn` 계산, GA·Pretendard 로드, Provider 조립                     |
| `src/components/Provider.tsx`          | Jotai, `AuthStateProvider`, `OverlayProvider`, 점검 리다이렉트(`ScheduleGate`), 전역 토스트    |
| `src/services/QueryClientProvider.tsx` | React Query 클라이언트 (`refetchOnWindowFocus: false`) + Devtools                              |
| `src/services/schedule/queries.ts`     | 입학 일정 조회 `useScheduleQuery` / `useSchedule`, `ScheduleUnavailableError`                  |
| `src/app/error.tsx`                    | `ScheduleUnavailableError`면 비시즌 안내 UI 표시                                               |
| `src/constants/common/constants.ts`    | `ROUTES`, `AUTH_COOKIES`, `FLAG`, `ADMISSION_PHONE_NUMBERS`, 쿼리 키 `KEY`, `USER_SCOPED_KEYS` |

## 디렉토리 구조

```
src/
├── apis/instance/        # Axios 인스턴스, 세션 만료 처리
├── app/                  # 라우트 (페이지 전용 로직은 *.hook.ts로 같은 폴더에 둠)
│   ├── form/             # 원서 작성 단계별 화면 (ApplicantInformation, Grade, FinalSubmission 등)
│   ├── management/       # 원서 관리
│   ├── result/{first,final}/
│   ├── enrollment/       # 입학 등록 안내 (원본은 예비 소집일 제출, 온라인 제출 없음)
│   ├── notice/[id]/, faq/, fair/{student,teacher}/[id]/
│   ├── login/, signup/, password/, withdrawal/
│   ├── simulation/       # 성적 모의계산
│   ├── tos/, privacy/, collection/   # 약관·개인정보 (챕터별 하위 폴더)
│   ├── inspection/       # 점검 안내
│   └── session/clear/    # 토큰 쿠키 삭제 Route Handler
├── components/           # 도메인별 컴포넌트 (common, form, main, mobile, result, management, ...)
├── constants/
│   ├── common/constants.ts
│   └── form/{constants,data}.ts   # 과목 목록, 자격증 목록 등
├── hooks/                # 앱 전용 훅 (index.ts 배럴, default export)
├── layouts/              # AppLayout, FormLayout
├── lib/                  # GoogleAnalytics, MainBackgroundPreload, Emotion registry
├── schemas/              # Zod 스키마 (Applicant/Education/Guardian/Introduction)
├── services/{도메인}/    # api.ts, queries.ts, mutations.ts
├── stores/               # Jotai atom (index.ts 배럴)
├── types/{도메인}/       # client.ts / remote.ts
└── utils/                # 포맷터, useFormStep, profileStorage 등 (index.ts 배럴)
```

## 작업 규칙

### API / React Query

`services/{도메인}/api.ts`에 `maru` 호출 함수를, `queries.ts`/`mutations.ts`에 훅을 둡니다. 쿼리 키는 `KEY` 상수를 사용합니다.

```typescript
// services/notice/api.ts
export const getNoticeDetail = async (id: number) => {
  const { data } = await maru.get<NoticeDetailRes>(`/notices/${id}`);

  return data;
};

// services/notice/queries.ts
export const useNoticeDetailQuery = (id: number) => {
  const { data, ...restQuery } = useQuery({
    queryKey: [KEY.NOTICE_DETAIL, id],
    queryFn: () => getNoticeDetail(id),
    retry: false,
  });

  return { data: data?.data, ...restQuery };
};
```

- 훅은 `data`를 언래핑하고 mutation은 `{ xxxMutate, ...restMutation }` 형태로 반환합니다.
- mutation 에러는 보통 `useApiError()`의 `handleError`로 토스트 처리합니다 (500이면 throw).
- 사용자별 데이터 쿼리 키를 추가하면 `USER_SCOPED_KEYS`에도 넣어야 세션 만료 시 캐시가 제거됩니다.

### 인증 (HttpOnly 쿠키)

- 토큰은 백엔드가 설정하는 HttpOnly 쿠키(`accessToken`, `refreshToken`)에 있으며 클라이언트 JS에서 읽거나 저장하지 않습니다. localStorage 토큰/Authorization 헤더 코드는 없습니다.
- 로그인 여부는 `@maru/hooks`의 `useAuthState()`(`isLoggedIn`, `setIsLoggedIn`)로 판단하며, 초기값은 `layout.tsx`가 쿠키 존재 여부로 넘깁니다.
- 401 응답 → `PATCH /auth`로 재발급 후 재시도(동시 요청은 큐잉). 로그인·회원가입·인증번호 등은 `REFRESH_EXCLUDED_REQUESTS`로 제외됩니다.
- 재발급이 4xx로 실패하면 `clearStaleSession()`(`POST /session/clear`)으로 쿠키를 지우고 `SESSION_EXPIRED_EVENT`를 발행합니다. `Provider`가 이를 받아 로그아웃 상태로 전환하고 `USER_SCOPED_KEYS` 쿼리를 제거하며, 가드 훅은 로그인 모달을 띄웁니다(`useSessionExpired`).
- 로그인 성공 시 이전 계정 상태가 남지 않도록 `window.location`으로 페이지를 새로 엽니다 (`services/auth/mutations.ts`).

### 미들웨어 / 보안

- `middleware.ts`는 점검 리다이렉트를 하지 않습니다. 교차 출처 변경 요청 차단만 담당합니다.
- `isCrossOriginMutation`은 반드시 `@maru/utils/functions/isCrossOriginMutation`에서 deep import합니다. 배럴(`@maru/utils`)을 쓰면 edge 미들웨어 번들에 emotion 등이 딸려 들어옵니다.
- 새 같은 출처 전용 Route Handler를 만들면 `config.matcher`에 추가하세요.

### 일정 / 접근 제어

- 일정은 상수가 아니라 API(`GET /schedules/current`)에서 옵니다. `useSchedule()`은 `원서_접수`, `일차_합격_발표`, `최종_합격_발표`, `입학_등록`, `점검_시작` 등 한글 키의 `Dayjs` 객체를 반환하고, 데이터가 없으면 `ScheduleUnavailableError`를 throw합니다.
- 점검 시간 리다이렉트는 `Provider.tsx`의 `ScheduleGate`가 `점검_시작`~`점검_끝` 기준으로 `/inspection` ↔ `/` 간에 처리합니다.
- 기간 제한 페이지는 `usePageAccessGuard`를 사용합니다 (로그인 확인 + 기간 외 안내 모달). 로그인만 필요하면 `useLoginGuard()`.

```typescript
const schedule = useSchedule();
usePageAccessGuard({
  period: { start: schedule.일차_합격_발표, end: schedule.이차_면접 },
  title: '1차 합격 발표 기간이 아닙니다',
  content:
    '1차 합격 발표 기간에만 확인이 가능합니다.\n1차 합격 발표 기간까지 조금만 기다려 주세요.',
});
```

| 페이지          | 허용 기간                                                                  |
| --------------- | -------------------------------------------------------------------------- |
| `/form`         | `원서_접수` ~ `원서_접수_마감` (현재 `bypassPeriod: true`로 우회 중, TODO) |
| `/management`   | `원서_접수` ~ `입학_등록_마감`                                             |
| `/result/first` | `일차_합격_발표` ~ `이차_면접`                                             |
| `/result/final` | `최종_합격_발표` ~ `입학_등록`                                             |
| `/enrollment`   | `입학_등록` ~ `입학_등록_마감`                                             |
| `/withdrawal`   | 로그인만 필요 (`useLoginGuard`)                                            |

### 원서 작성 흐름

- `app/form/page.tsx`가 `formStepAtom` 값(`지원자정보` → `보호자정보` → `출신학교및학력` → `전형선택` → `성적입력` → `자기소개서` → `초안작성완료` → `초안제출완료` → `최종제출` → `최종제출완료`)에 따라 `SwitchCase`로 화면을 전환합니다.
- `components/common/FormWrapper`의 `FormStatusManager`는 서버 원서 상태로 단계를 맞추고, `SaveFormManager`는 임시저장 데이터를 `formAtom` 등에 한 번 복원합니다.
- 단계 이동 시 `utils/formStep.ts`의 `useFormStep().run({ schema, formData, nextStep, setErrors })`가 Zod 검증 → 단계 변경 → 임시저장을 처리합니다.
- `useSaveFormMutation`은 `lastSavedFormAtom`과 비교해 바뀐 경우에만 전송하고, `scope: { id: KEY.SAVE_FORM }`으로 요청을 직렬화합니다.
- 제출: `useSubmitDraftFormMutation`(초안) → `useUploadFormMutation`/`useSubmitFinalFormMutation`(최종). PDF는 `useExportFormMutation`/`useExportReceiptMutation`으로 받습니다.
- 증명사진 업로드 정보는 `utils/profileStorage.ts`가 localStorage에 계정(owner)별로 저장합니다.
- 성적 계산은 `hooks/useGradeCaculation.ts`(오타 유지), 모의계산 UI는 `components/form/Calculators/`.

### Jotai

atom은 `src/stores`에 정의하고 `@/stores`에서 import합니다. 쓰기만 할 때는 `useSetAtom`을 사용합니다.

### 모바일

`components/common/MobileProvider`가 `isMobileDevice()`면 `components/mobile`의 별도 화면(`stepAtom`: LOGIN/MAIN/…)을 렌더링합니다. 데스크톱과 모바일 문구·로직이 분리되어 있으므로 안내 문구 수정 시 두 곳을 모두 확인하세요 (예: `MobileMain.tsx`).

### 기타

- 주소 검색: `components/form/FindAddressModal`에서 `react-daum-postcode`를 쓰며 `scriptUrl`은 `https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js`입니다.
- 이미지 `remotePatterns`는 `NEXT_PUBLIC_BASE_URL` 호스트만 허용됩니다.

## 환경 변수

| 이름                                  | 사용처                                                        |
| ------------------------------------- | ------------------------------------------------------------- |
| `NEXT_PUBLIC_BASE_URL`                | `next.config.js` 백엔드 rewrite 대상, 이미지 허용 호스트      |
| `NEXT_PUBLIC_GOOGLE_ANALYTICS`        | `layout.tsx` GA ID (없으면 GA 미로드)                         |
| `NEXT_PUBLIC_TEST_ENABLED`            | `FLAG.테스트_진행` (`'true'`일 때 활성)                       |
| `NEXT_PUBLIC_ADMISSION_PHONE_NUMBERS` | 입학담당관 번호, 쉼표 구분 (기본값 `051-970-1792`)            |
| `NEXT_PUBLIC_ADMISSION_GUIDELINES`    | 입학 요강 링크 (`GuidelineBox`, `FirstResultContent.hook.ts`) |

## 스크립트 / 검증

```bash
pnpm --filter user dev           # next dev
pnpm --filter user build
pnpm --filter user start         # next start -p 3000
pnpm --filter user lint          # next lint (경고 허용)
pnpm --filter user check-types   # tsc --noEmit
```

테스트 러너는 없습니다. 변경 후 `.claude/hooks/verify.sh`(변경된 앱의 lint + check-types, `--build`로 빌드 포함)로 검증합니다.

## 의존성

- 워크스페이스: `@maru/design-system`, `@maru/ui`, `@maru/hooks`, `@maru/icon`, `@maru/utils` (모두 `transpilePackages`에 등록)
- 주요 외부: `next` ^14.2.35, `@tanstack/react-query` (+ devtools), `jotai`, `axios`, `@emotion/react`·`@emotion/styled`, `dayjs`, `zod`, `@toss/react`(`SwitchCase` 등), `@toss/use-overlay`(모달), `react-daum-postcode`, `smartcrop`(증명사진 크롭)
- `jwt-decode`는 `package.json`에 선언돼 있지만 `src`에서 사용하지 않습니다.
