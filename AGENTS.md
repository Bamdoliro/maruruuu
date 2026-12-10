# maruruuu

**maruruuu**(마루)는 부산소프트웨어마이스터고등학교 입학 전형 시스템의 프런트엔드입니다. 학생용 지원서 작성·결과 확인 앱(user)과 관리자 앱(admin)으로 구성된 pnpm + Turbo 모노레포입니다. 백엔드(marubase)는 별도 레포입니다.

- Next.js 14 (App Router), React 18, TypeScript 5.5.4 (`strict`)
- 상태: Jotai(전역), TanStack Query v5(서버 상태)
- 스타일: Emotion (`@emotion/styled`)
- 도구: pnpm 9, Turbo 2, ESLint 8, Prettier 3, husky + lint-staged

## 구조

| 경로                     | 패키지                                   | 설명                                                | 문서                               |
| ------------------------ | ---------------------------------------- | --------------------------------------------------- | ---------------------------------- |
| `apps/user`              | `user`                                   | 학생용 앱 (지원서, 결과, 입학 등록, 공지/FAQ)       | `apps/user/AGENTS.md`              |
| `apps/admin`             | `admin`                                  | 관리자 앱 (지원서 검토, 공지/FAQ, 통계, 메시지)     | `apps/admin/AGENTS.md`             |
| `packages/design-system` | `@maru/design-system`                    | `color`, `font` 토큰, `GlobalStyle`                 | `packages/design-system/AGENTS.md` |
| `packages/ui`            | `@maru/ui`                               | 공용 컴포넌트 (`Button`, `Text`, `Row`, `Modal` 등) | `packages/ui/AGENTS.md`            |
| `packages/hooks`         | `@maru/hooks`                            | 공용 훅 (`useToast` 등)                             | `packages/hooks/AGENTS.md`         |
| `packages/icon`          | `@maru/icon`                             | SVG 아이콘 컴포넌트 (`Icon*`)                       | `packages/icon/AGENTS.md`          |
| `packages/utils`         | `@maru/utils`                            | 스타일 헬퍼(`flex` 등), 포매팅, 보안 유틸           | `packages/utils/AGENTS.md`         |
| `configs/*`              | `@maru/eslint-config*`, `@maru/tsconfig` | 공유 ESLint/tsconfig                                | `configs/AGENTS.md`                |

루트 설정 파일: `package.json`(스크립트, lint-staged), `pnpm-workspace.yaml`, `turbo.json`, `.prettierrc`, `.husky/`. 루트에는 `tsconfig.json`과 ESLint 설정이 없고, 각 워크스페이스가 `configs/`를 상속합니다.

## 꼭 알아야 할 것

- **패키지는 빌드하지 않습니다.** `packages/*`의 `main`/`types`가 `index.ts` 소스를 가리키고, 두 앱의 `next.config.js`가 `transpilePackages`로 직접 컴파일합니다. 패키지를 고치면 두 앱 모두에 바로 반영되므로 두 앱을 모두 검증하세요.
- **API는 같은 출처 프록시를 거칩니다.** axios 인스턴스는 `src/apis/instance/instance.ts`에 있습니다(`maru`: `/api`, admin은 `maruAdmin`: `/api/admin`도 있음). `next.config.js`의 `rewrites`가 `/api/:path*`를 `NEXT_PUBLIC_BASE_URL`로 넘깁니다.
- **인증은 HttpOnly 쿠키입니다.** `accessToken`, `refreshToken` 쿠키는 백엔드가 설정하고 `withCredentials: true`로 자동 첨부됩니다. 클라이언트 코드는 토큰을 저장하거나 읽지 않으며(localStorage에 두지 않음), 쿠키 존재 여부 확인은 서버 쪽(`middleware.ts`, `layout.tsx`)에서만 합니다. 401 처리와 토큰 재발급은 인스턴스 인터셉터가 담당합니다.
- **CSRF 방어는 `middleware.ts`에 있습니다.** `/api` 변경 요청(POST/PUT/PATCH/DELETE)의 교차 출처를 `isCrossOriginMutation`으로 차단합니다. middleware에서는 `@maru/utils/functions/isCrossOriginMutation`처럼 **deep import**해야 합니다. 배럴(`@maru/utils`)은 Emotion/dompurify를 끌어와 edge 런타임에서 문제가 됩니다.
- **admin은 lint 경고도 실패입니다** (`next lint --max-warnings 0`). user는 경고를 허용합니다.
- **테스트 러너가 없습니다.** 검증은 lint + 타입 체크 + 빌드, 그리고 수동 확인입니다.

## 명령

```bash
pnpm install
pnpm dev            # admin, user 개발 서버
pnpm lint           # 전체 lint
pnpm check-types    # 전체 tsc --noEmit
pnpm build          # 전체 빌드
pnpm format         # prettier --write (ts, tsx, md)

pnpm turbo run lint check-types --filter=./apps/admin   # 한 앱만
pnpm add <pkg> --filter=user                            # 한 앱에 의존성 추가
```

start 포트는 user 3000, admin 3001입니다.

## 검증

CI(`.github/workflows/ci.yml`)는 PR마다 admin, user 각각 `lint → check-types → build`를 실행합니다. 로컬에서 같은 기준으로:

```bash
.claude/hooks/verify.sh          # 변경 영향 앱만 lint + check-types
.claude/hooks/verify.sh --build  # build까지
.claude/hooks/verify.sh --all    # 두 앱 모두
```

`apps/admin/**`는 admin, `apps/user/**`는 user, `packages/**`·`configs/**`·루트 설정은 두 앱 모두를 검사합니다. Claude Code에서는 Stop 훅이 턴 종료 전에 자동 실행합니다.

동작이 바뀌는 변경은 dev 서버를 띄워 `curl`이나 브라우저로 확인하고, 확인한 것과 못 한 것을 PR에 적습니다.

## 코드 패턴

### 서버 상태: `services/<도메인>/`

API 함수(`api.ts`)와 React Query 훅(`queries.ts`, `mutations.ts`)을 도메인별로 둡니다. 쿼리 키는 `constants`의 `KEY`를 씁니다.

```typescript
// apps/user/src/services/notice/api.ts
export const getNoticeDetail = async (id: number) => {
  const { data } = await maru.get<NoticeDetailRes>(`/notices/${id}`);

  return data;
};

// apps/user/src/services/notice/queries.ts
export const useNoticeDetailQuery = (id: number) => {
  const { data, ...restQuery } = useQuery({
    queryKey: [KEY.NOTICE_DETAIL, id],
    queryFn: () => getNoticeDetail(id),
    retry: false,
  });

  return { data: data?.data, ...restQuery };
};
```

요청/응답 타입은 `src/types/<도메인>/remote.ts`, 화면용 타입은 `client.ts`에 둡니다.

### 전역 상태: Jotai

atom은 user `src/stores`, admin `src/store`에 정의하고 배럴(`@/stores`, `@/store`)로 export합니다. 소비처에서는 `useAtom` / `useAtomValue` / `useSetAtom`을 직접 쓰며, **쓰기만 할 때는 반드시 `useSetAtom`을 써서 불필요한 구독을 만들지 않습니다.**

```typescript
// apps/user/src/stores/user/user.ts
export const userAtom = atom<User>({
  name: '',
  authority: '',
  phoneNumber: '',
});
```

### 컴포넌트와 스타일

공용 컴포넌트·토큰·아이콘은 `@maru/*`에서 가져오고, 스타일은 같은 파일 아래쪽에 `styled`로 둡니다.

```tsx
import { color } from '@maru/design-system';
import { IconArrowOutward } from '@maru/icon';
import { Row, Text } from '@maru/ui';
import { flex } from '@maru/utils';
import styled from '@emotion/styled';

const GuidelineBox = () => (
  <StyledGuidelineBox>
    <Row gap={8} alignItems="center">
      <Text fontType="H3" color={color.gray900}>
        입학 전형 요강
      </Text>
      <IconArrowOutward width={36} height={36} color={color.maruDefault} />
    </Row>
  </StyledGuidelineBox>
);

export default GuidelineBox;

const StyledGuidelineBox = styled.div`
  ${flex({ flexDirection: 'column', justifyContent: 'space-between' })}
`;
```

색상·폰트는 하드코딩하지 말고 `color`, `font` 토큰을 씁니다. 두 앱에서 함께 쓰일 컴포넌트만 `packages/ui`로 올립니다.

### import

- 앱 내부는 `@/*` 경로 별칭 (`src/*`)
- 타입만 가져올 때는 `import type` (ESLint `consistent-type-imports` 오류)

## 환경 변수

각 앱의 `.env`에서 관리하며 에이전트는 읽거나 수정하지 않습니다. 변수 목록 템플릿은 `apps/*/.env.example`입니다.

| 변수                                  | 앱          | 용도                                             |
| ------------------------------------- | ----------- | ------------------------------------------------ |
| `NEXT_PUBLIC_BASE_URL`                | user, admin | 백엔드 주소 (`/api` rewrite 대상, 이미지 도메인) |
| `NEXT_PUBLIC_GOOGLE_ANALYTICS`        | user        | GA ID                                            |
| `NEXT_PUBLIC_ADMISSION_GUIDELINES`    | user        | 입학 전형 요강 PDF 주소                          |
| `NEXT_PUBLIC_ADMISSION_PHONE_NUMBERS` | user        | 문의 전화번호 (기본값 있음)                      |
| `NEXT_PUBLIC_TEST_ENABLED`            | user        | `'true'`면 테스트 진행 모드                      |

## Git 규칙

- 브랜치: 이슈 단위 `feat/#<번호>`, `fix/#<번호>`, `chore/#<번호>`
- 커밋: `<type>(<scope>): <한국어 메시지>` (`.husky/commit-msg`가 강제)
  - type: `feat` `fix` `refactor` `chore` `docs` `test` `style` `perf` `ci` `build`
  - scope(선택): `admin` `user` `common`
- 커밋 전 lint-staged가 `eslint --fix` + `prettier --write`를 실행합니다.
- PR은 `.github/PULL_REQUEST_TEMPLATE.md`(📄 Summary / 🔨 Tasks / 🙋🏻 More)를 따릅니다.
