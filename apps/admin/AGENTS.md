# admin

부산소프트웨어마이스터고등학교 입학전형 시스템 마루의 어드민 Next.js 앱입니다. 관리자가 원서, 공지사항, FAQ, 단체 메시지, 입학 설명회, 입학 등록원, 분석, 일정을 관리합니다.

**스택**: Next.js 14 (App Router), React 18, TypeScript 5.5.4, Axios, React Query, Jotai, Emotion, `@toss/use-overlay`
**인증**: 백엔드가 발급하는 HttpOnly 쿠키(`accessToken`, `refreshToken`). 클라이언트 코드에서 토큰을 직접 읽거나 저장하지 않습니다.

## 스크립트

| 명령          | 내용                                       |
| ------------- | ------------------------------------------ |
| `dev`         | `next dev`                                 |
| `build`       | `next build`                               |
| `start`       | `next start -p 3001`                       |
| `lint`        | `next lint --max-warnings 0` (경고도 실패) |
| `check-types` | `tsc --noEmit`                             |

테스트 러너는 없습니다. 변경 후 검증은 루트의 `.claude/hooks/verify.sh`(영향받는 앱의 lint + check-types, `--build`로 빌드 포함)를 사용합니다.

## 주요 파일

- `next.config.js` - `/api/:path*` → `${NEXT_PUBLIC_BASE_URL}/:path*` rewrite, 이미지 `remotePatterns`, 보안 헤더, `transpilePackages`(`@maru/*`), `compiler.emotion`
- `src/middleware.ts` - `/api` 교차 출처 변경 요청 차단 + 보호 라우트의 `refreshToken` 쿠키 검사
- `src/apis/instance/instance.ts` - Axios 인스턴스 `maru`, `maruAdmin`과 401 재발급 인터셉터
- `src/constants/common/constant.ts` - `KEY`(쿼리 키), `ROUTES`, `EMPTY_VALUE`
- `src/app/layout.tsx` - 서버 컴포넌트. 쿠키 존재 여부로 `initialLoggedIn` 계산 후 `StyledComponentsRegistry` > `QueryClientProvider` > `Provider` 로 감쌈
- `src/components/Provider.tsx` - Jotai `Provider`, `@maru/hooks`의 `AuthStateProvider`, `OverlayProvider`, `GlobalStyle`, 전역 토스트(`@maru/ui`의 `Toast` + `useToast`)
- `src/services/QueryClientProvider.tsx` - `QueryClient`(`refetchOnWindowFocus: false`), 개발 모드에서 Devtools
- `src/layouts/AppLayout.tsx` - `SideBar` + 본문 `Section` 레이아웃 (`forwardRef`로 스크롤 컨테이너 ref 전달 가능)

환경 변수는 `NEXT_PUBLIC_BASE_URL` 하나만 `next.config.js`에서 사용합니다.

## 디렉토리 구조

```
src/
├── app/            # 라우트 (page.tsx는 모두 'use client')
├── apis/instance/  # Axios 인스턴스
├── components/     # 도메인별 컴포넌트 + common/ (DataBox, FunctionDropdown, SideBar, SideMenu, TableHeader, TableItem)
├── constants/      # common/constant.ts + 도메인별 {domain}/constant.ts
├── hooks/          # useApiError, useScrollRestoration (+ requestScrollRestoration)
├── layouts/        # AppLayout
├── lib/            # StyledComponentRegistry (현재 children만 렌더링하는 래퍼)
├── services/       # {domain}/api.ts, queries.ts, mutations.ts
├── store/          # Jotai atoms (배럴: @/store)
├── types/          # {domain}/client.ts, remote.ts
└── utils/          # functions/* (배럴: @/utils)
```

### 라우트 (`src/app`)

| 경로                                                             | 사이드바 이름    | 내용                          |
| ---------------------------------------------------------------- | ---------------- | ----------------------------- |
| `/`                                                              | -                | 로그인 (인증 불필요)          |
| `/form`, `/form/[id]`                                            | 원서 관리        | 원서 목록/상세                |
| `/notice`, `/notice/create`, `/notice/[id]`, `/notice/edit/[id]` | 공지사항         | 공지 CRUD                     |
| `/faq`, `/faq/create`, `/faq/[id]`, `/faq/edit/[id]`             | 자주 묻는 질문   | FAQ CRUD                      |
| `/message`                                                       | 단체 메시지 발송 | 상태/전형/전체 대상 메시지    |
| `/fair`, `/fair/create`, `/fair/[id]`                            | 입학 설명회 관리 | 설명회 목록/생성/상세(신청자) |
| `/registration`                                                  | 입학 등록원      | 등록 현황                     |
| `/analysis`                                                      | 분석             | 지원자 통계                   |
| `/schedule`                                                      | 일정 관리        | 전형 일정 조회/수정           |

새 라우트를 추가하면 `ROUTES`, `SideBar`의 `NAVIGATION_DATA`, `middleware.ts`의 `config.matcher`를 함께 갱신해야 합니다.

### 서비스 (`src/services`)

| 모듈            | api.ts 함수                                                                                                                                                                                                                                                                                   |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `admin/`        | `getAdmin`                                                                                                                                                                                                                                                                                    |
| `auth/`         | `postLoginAdmin`, `deleteLogoutAdmin`                                                                                                                                                                                                                                                         |
| `form/`         | `getFormList`, `getFormDetail`, `getSecondScoreFormat`, `patchSecondScoreFormat`, `patchSecondRoundResult`, `patchSecondRoundResultAuto`, `patchReceiveStatus`, `getExportExcel`, `getExportScoreExcel`, `getFormUrl`, `getMergedFormPdf`, `getAllAdmissionTicket`, `getApplicationFormExcel` |
| `notice/`       | `getNoticeList`, `getNoticeDetail`, `postNotice`, `putNotice`, `deleteNotice`, `postNoticeFile`, `putNoticeFileUrl`                                                                                                                                                                           |
| `faq/`          | `getFaqList`, `getFaqDetail`, `postFaq`, `putFaq`, `deleteFaq`                                                                                                                                                                                                                                |
| `fair/`         | `getFairList`, `getFairDetail`, `getFairExportExcel`, `postFairReq` (수정/삭제 API 없음)                                                                                                                                                                                                      |
| `message/`      | `postMessageByStatus`, `postMessageByType`, `postMessageToAll`, `getMessageRecipientList`                                                                                                                                                                                                     |
| `analysis/`     | `getApplicantCountList`, `getGradeDistributionList`, `getGenderRatioList`, `getGraduatedSchoolList`                                                                                                                                                                                           |
| `registration/` | `getRegistrationList`                                                                                                                                                                                                                                                                         |
| `schedule/`     | `getCurrentSchedule`, `putCurrentSchedule`                                                                                                                                                                                                                                                    |

`admin/`, `analysis/`, `registration/`은 `queries.ts`만, `auth/`는 `mutations.ts`만 있습니다.

### 전역 상태 (`src/store`)

`@/store` 배럴에서 export합니다.

| 모듈       | atom                                                                                                                                                                                                 |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `form/`    | `formListTypeAtom`, `formListSortingTypeAtom`, `schoolSearchAtom`, `formToPrintAtom`, `isFormToPrintSelectingAtom`, `secondRoundResultAtom`, `isSecondRoundResultEditingAtom`, `secondScoreFileAtom` |
| `fair/`    | `fairFormAtom`                                                                                                                                                                                       |
| `message/` | `messageFormAtom`                                                                                                                                                                                    |
| `notice/`  | `noticeFileAtom`, `uploadedNoticeFileAtom`                                                                                                                                                           |

소비처에서는 `useAtom` / `useAtomValue` / `useSetAtom`을 직접 사용하고, 쓰기만 할 때는 `useSetAtom`을 씁니다.

### 유틸 (`src/utils`)

`@/utils` 배럴: `resizeTextarea`, `formatDate`, `formatPhoneNumber`, `convertToResponsive`, `maskName`, `isPopupBlocked`.
`convertToApiDateFormat`, `convertToApiDateTimeFormat`은 배럴에 없으므로 `@/utils/functions/...`에서 직접 import합니다. 레이아웃용 `flex` 등은 `@maru/utils`에서 가져옵니다.

## 인증 & 미들웨어

### `src/middleware.ts`

- `matcher`: `/api/:path*`와 보호 라우트(`/form`, `/notice`, `/faq`, `/message`, `/fair`, `/registration`, `/analysis`, `/schedule` 하위).
- `/api`로 시작하는 요청: `isCrossOriginMutation(method, headers)`가 true면 403, 아니면 통과. 토큰 검사는 하지 않습니다.
- 그 외: `refreshToken` 쿠키가 없거나, `jwtDecode`로 읽은 `exp`가 지났거나, 디코딩 실패면 `/`로 리다이렉트(만료/실패 시 쿠키 삭제).
- `isCrossOriginMutation`은 `@maru/utils/functions/isCrossOriginMutation`에서 **deep import**합니다. `@maru/utils` 배럴은 emotion/dompurify를 끌어오므로 edge 런타임인 middleware에서 배럴 import를 쓰면 안 됩니다.

### `src/apis/instance/instance.ts`

- `maru`: `baseURL: '/api'`, `maruAdmin`: `baseURL: '/api/admin'`. 둘 다 `withCredentials: true`, `timeout: 15000`, 기본 `Content-Type: application/json`.
- 요청은 같은 출처의 `/api`로 나가고 `next.config.js` rewrite가 백엔드로 넘깁니다. 쿠키는 브라우저가 자동으로 실어 보냅니다.
- 401 응답 시 `PATCH /auth`로 재발급 후 원 요청을 재시도합니다. 재발급 중 들어온 401 요청은 큐에 넣었다가 처리하고, `_retry` 플래그로 재발급 반복을 막습니다. `POST/PATCH /auth` 자체는 재발급 대상에서 제외됩니다. 재발급 실패 시 `window.location.href = ROUTES.MAIN`.
- 로그인 상태 UI는 `@maru/hooks`의 `useAuthState().setIsLoggedIn`으로 관리합니다(로그인 성공/로그아웃 mutation에서 호출).

### 로그인 흐름

`src/app/page.tsx` → `src/app/Login.hooks.ts`(`useInput`, `useLoginAction`) → `useLoginAdminMutation`: `POST /auth` 후 `GET /users`로 `authority === 'ADMIN'`을 확인하고 아니면 토스트 후 `/`에 머뭅니다.

## 코드 패턴

### api.ts

백엔드(marubase)의 `/admin/*` 컨트롤러(analysis, fairs, forms, messages, notices, questions, schedules)는 `maruAdmin`, 그 외 공통 컨트롤러(`/auth`, `/users`, `/notices`, `/questions`, `/fairs`, `/forms/{id}` 등)는 `maru`로 호출합니다. 같은 리소스라도 관리자용 변경·목록 API는 `/admin` 쪽에 있으니 백엔드 경로를 확인하고 고르세요.

```typescript
import { maru, maruAdmin } from '@/apis/instance/instance';
import type { GetNoticeListRes, PostNoticeReq } from '@/types/notice/remote';

export const getNoticeList = async () => {
  const { data } = await maru.get<GetNoticeListRes>('/notices');

  return data;
};

export const postNotice = async (params: PostNoticeReq) => {
  const { data } = await maruAdmin.post('/notices', params);

  return data;
};
```

`FormData` 업로드는 기본 헤더가 JSON이므로 `Content-Type: multipart/form-data`를 명시합니다(`patchSecondScoreFormat` 참고).

### queries.ts

`queryKey`는 `KEY` 상수를 쓰고, `data`를 꺼내 나머지와 함께 반환합니다.

```typescript
export const useNoticeDetailQuery = (id: number) => {
  const { data, ...restQuery } = useQuery({
    queryKey: [KEY.NOTICE_DETAIL, id],
    queryFn: () => getNoticeDetail(id),
  });

  return { data: data?.data, ...restQuery };
};
```

### mutations.ts

`mutate`를 `{동작}Mutate`로 이름 붙여 반환하고, 에러는 `useApiError().handleError`, 성공 알림은 `@maru/hooks`의 `useToast`를 씁니다.

```typescript
export const usePutNoticeMutation = (id: number) => {
  const { handleError } = useApiError();
  const router = useRouter();
  const { toast } = useToast();

  const { mutate: putNoticeMutate, ...restMutation } = useMutation({
    mutationFn: (params: PutNoticeReq) => putNotice(id, params),
    onSuccess: () => {
      toast('공지사항이 수정되었습니다.', 'SUCCESS');
      router.push(`${ROUTES.NOTICE}/${id}`);
    },
    onError: handleError,
  });

  return { putNoticeMutate, ...restMutation };
};
```

### 페이지/컴포넌트

- 페이지는 `'use client'` + `AppLayout`으로 감싸고, 스타일은 같은 파일 하단에 `@emotion/styled`로 정의합니다. UI는 `@maru/ui`(`Text`, `Button`, `Column`, `Row`, `Loader` 등), 색/폰트는 `@maru/design-system`의 `color`, `font`.
- 컴포넌트는 `components/{domain}/{Component}/{Component}.tsx`, 로직은 같은 폴더의 `*.hooks.ts`로 분리합니다(예: `NoticeCreate.hooks.ts`, `fairDetail.hooks.ts` — 파일명 대소문자는 혼재).
- 모달은 `@toss/use-overlay`의 `useOverlay`로 엽니다.
- 타입은 `types/{domain}/remote.ts`(API 요청/응답), `client.ts`(UI용)로 나눕니다.

## 새 도메인 추가 체크리스트

1. `src/types/{domain}/client.ts`, `remote.ts`
2. `src/services/{domain}/api.ts`, `queries.ts`, `mutations.ts`
3. `KEY`에 쿼리 키, `ROUTES`에 경로 추가
4. 필요 시 `src/store/{domain}/` atom + `src/store/index.ts` export
5. `src/app/{route}/page.tsx`, `src/components/{domain}/`
6. `SideBar`의 `NAVIGATION_DATA`, `middleware.ts`의 `matcher` 갱신

## 주의사항

- 토큰을 `localStorage`나 JS 쿠키로 다루지 마세요. 인증은 HttpOnly 쿠키 + `withCredentials`로만 동작합니다.
- 백엔드 호출은 절대 URL이 아니라 `maru`/`maruAdmin`(상대 경로 `/api`)을 거쳐야 rewrite와 middleware 교차 출처 차단이 적용됩니다. 예외는 presigned URL 업로드(`putNoticeFileUrl`)로, 이때만 bare `axios`를 씁니다.
- `useApiError`는 `alert`로 에러를 보여줍니다. 토스트가 필요하면 mutation의 `onError`에서 `useToast`를 직접 쓰는 기존 예(`useLogoutAdminMutation`)를 따르세요.
