# Development Guidelines

## 프로젝트 개요

Next.js 15 App Router + Supabase 인증 스타터 킷 위에 **모임 이벤트 관리** 기능을 추가하는
프로젝트.  
호스트가 이벤트를 생성하고 공유 링크로 비로그인 참여자를 모집·관리하는 서비스.

- **기술 스택**: Next.js 15 App Router, React 19, TypeScript 5, Supabase (PostgreSQL + Auth + RLS),
  TailwindCSS 3, shadcn/ui
- **개발 단계**: Phase 1-2 (더미 데이터 UI) → Phase 3 (DB 연동) → Phase 4 (최적화)
- **현재 진행**: `docs/ROADMAP.md`에서 확인

---

## 디렉터리 구조

```
app/
  auth/               # 인증 라우트 (login, sign-up, forgot-password, etc.)
  protected/          # 로그인 필수 라우트
    events/           # 이벤트 관리 (Phase 1 이후 추가)
  events/[id]/        # 공개 참여자뷰 (비로그인 접근 가능)
components/
  ui/                 # shadcn/ui 컴포넌트 (직접 수정 금지)
  *.tsx               # 도메인 컴포넌트
lib/
  supabase/
    server.ts         # SSR 클라이언트
    client.ts         # CSR 클라이언트
    proxy.ts          # 세션 갱신 미들웨어
  events/             # 이벤트 데이터 접근 레이어 (Phase 3에서 추가)
  constants.ts        # union 타입 상수 (Phase 1에서 추가)
  dummy-data.ts       # 더미 데이터 (Phase 1-2 전용)
  utils.ts            # cn() 클래스 병합 유틸리티
types/
  supabase.ts         # DB 타입 (수동 관리, Phase 3에서만 수정)
  event.ts            # UI용 로컬 타입 (Phase 1-2 전용)
proxy.ts              # Next.js proxy export (proxy.ts → lib/supabase/proxy.ts)
docs/ROADMAP.md       # 개발 로드맵 및 진행 상황
```

---

## Supabase 클라이언트 사용 규칙

### Server Component / Route Handler / Server Action

```ts
// ✅ 올바른 사용 - 매 함수 호출마다 새 인스턴스 생성
import { createClient } from "@/lib/supabase/server";

export default async function Page() {
  const supabase = await createClient();
  // ...
}
```

```ts
// ❌ 금지 - 전역 변수에 저장
const supabase = await createClient(); // 모듈 최상위 레벨 금지
```

### Client Component

```ts
// ✅ "use client" 컴포넌트에서만 사용
import { createClient } from "@/lib/supabase/client";

const supabase = createClient(); // await 없음
```

---

## 인증 확인 규칙

### 보호된 라우트 패턴 (페이지 직접 인증)

```ts
// ✅ 올바른 인증 확인 - getClaims() 사용
const supabase = await createClient();
const { data, error } = await supabase.auth.getClaims();

if (error || !data?.claims) {
  redirect("/auth/login");
}

const userId = data.claims.sub; // 사용자 ID
```

```ts
// ❌ 금지 - getUser() 사용 금지 (getClaims()보다 느림)
const {
  data: { user },
} = await supabase.auth.getUser();
```

- `/protected/*` 하위 모든 페이지는 페이지 상단에서 직접 인증 확인
- **별도 `middleware.ts` 파일로 라우트 가드 구현 금지** (세션 갱신은 `proxy.ts`만 담당)

---

## 라우트 구조 규칙

| 경로                                   | 접근 권한            | 설명                   |
| -------------------------------------- | -------------------- | ---------------------- |
| `/protected/events`                    | 로그인 필수          | 이벤트 목록 (호스트뷰) |
| `/protected/events/new`                | 로그인 필수          | 이벤트 생성            |
| `/protected/events/[id]`               | 로그인 필수          | 이벤트 상세 (호스트뷰) |
| `/protected/events/[id]/edit`          | 로그인 필수          | 이벤트 수정            |
| `/protected/events/[id]/participants`  | 로그인 필수          | 참여자 목록            |
| `/protected/events/[id]/announcements` | 로그인 필수          | 공지 목록              |
| `/events/[id]`                         | 공개 (비로그인 가능) | 참여자뷰               |

- 호스트 라우트는 반드시 `/protected/events/` 하위에 배치
- 공개 참여자뷰는 `/events/[id]`에 배치 (app 루트 하위)

---

## 타입 시스템 규칙

### types/supabase.ts (DB 타입)

- **Phase 1-2에서 수정 금지** - Phase 3 DB 스키마 확정 후에만 수정
- 테이블 추가 시 `Relationships: []` 필드 반드시 포함 (`@supabase/postgrest-js` v2 요구사항)
- 각 테이블마다 편의 타입 export 필수

```ts
// ✅ 올바른 형식
profiles: {
  Row: { ... };
  Insert: { ... };
  Update: { ... };
  Relationships: []; // 필수
};

// 편의 타입 export
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];
```

### types/event.ts (Phase 1-2 로컬 UI 타입)

- Phase 1-2에서만 사용하는 임시 타입 파일
- Phase 3에서 Supabase 타입으로 교체 후 삭제

### lib/constants.ts (상태 상수)

```ts
// ✅ 올바른 상태 정의 방식
export const EVENT_STATUS = ["recruiting", "closed", "ended"] as const;
export type EventStatus = (typeof EVENT_STATUS)[number];

export const PARTICIPANT_STATUS = ["pending", "confirmed", "rejected"] as const;
export type ParticipantStatus = (typeof PARTICIPANT_STATUS)[number];
```

---

## UI 컴포넌트 규칙

### shadcn/ui 컴포넌트 추가

```bash
# ✅ 항상 이 명령어로 추가 (직접 파일 생성 금지)
npx shadcn@latest add <컴포넌트명>
```

- shadcn 컴포넌트는 `components/ui/`에만 위치
- `components/ui/` 파일 직접 수정 금지 (업그레이드 시 덮어씌워짐)

### 클래스 병합

```ts
// ✅ 항상 cn() 사용
import { cn } from "@/lib/utils";

<div className={cn("base-class", className, { "conditional": condition })} />
```

### 클라이언트/서버 컴포넌트 구분

```ts
// ✅ 상태/이벤트 핸들러 있을 때만 "use client" 추가
"use client";

// ✅ 데이터 fetch는 Server Component에서 (기본값)
export default async function Page() {
  const supabase = await createClient();
  const data = await supabase.from("...").select("*");
  return <ClientComponent data={data} />;
}
```

---

## 데이터 접근 레이어 규칙 (Phase 3)

- `lib/events/` 디렉터리에 기능별로 분리
- Server Action은 `"use server"` 지시자 포함
- 폼 제출 후 반드시 `revalidatePath` 및 `redirect` 처리

```ts
// ✅ Server Action 패턴
"use server";

export async function createEvent(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { claims },
  } = await supabase.auth.getClaims();
  // host_id 검증 후 처리
  revalidatePath("/protected/events");
  redirect("/protected/events");
}
```

### RLS 정책 원칙

| 테이블                | SELECT | INSERT         | UPDATE/DELETE          |
| --------------------- | ------ | -------------- | ---------------------- |
| `events`              | 공개   | 로그인 사용자  | `host_id = auth.uid()` |
| `event_participants`  | host만 | 공개(비로그인) | host만                 |
| `event_announcements` | 공개   | host만         | host만                 |

---

## 더미 데이터 규칙 (Phase 1-2)

- 더미 데이터는 `lib/dummy-data.ts`에만 작성
- 컴포넌트에서 직접 더미 데이터 하드코딩 금지
- Phase 3에서 실제 DB 조회로 교체 시 `lib/dummy-data.ts` import 제거

```ts
// ✅ 더미 데이터 조회 헬퍼 패턴
export function getEventById(id: string): Event | undefined {
  return DUMMY_EVENTS.find((e) => e.id === id);
}
```

---

## 코드 표준

- **들여쓰기**: 2칸 스페이스
- **UI 텍스트 / 에러 메시지**: 한국어
- **변수명 / 함수명 / 파일명**: 영어 (camelCase / PascalCase)
- **주석**: 한국어
- **import 순서**: ESLint `simple-import-sort` 자동 적용 (커밋 시 자동 정렬)

```ts
// ✅ 올바른 컴포넌트 패턴
export function EventCard({ event, className, ...props }: EventCardProps) {
  return (
    <div className={cn("...", className)} {...props}>
      {event.title}
    </div>
  );
}
```

---

## 핵심 파일 상호작용 규칙

| 작업                                    | 함께 수정해야 할 파일                              |
| --------------------------------------- | -------------------------------------------------- |
| DB 테이블 추가/수정                     | `types/supabase.ts` 동시 업데이트                  |
| 새 shadcn 컴포넌트 필요                 | `npx shadcn@latest add` 실행                       |
| 이벤트 상태 상수 변경                   | `lib/constants.ts` + 관련 컴포넌트 일괄 수정       |
| 로드맵 Task 완료                        | `docs/ROADMAP.md`에서 해당 Task에 `✅ - 완료` 표시 |
| Phase 3: 로컬 타입 → Supabase 타입 교체 | `types/event.ts` 삭제 + import 경로 전체 수정      |

---

## 테스트 규칙

- **API/비즈니스 로직 Task (Phase 3)**: Playwright MCP로 테스트 필수
- 각 Task의 "테스트 체크리스트" 항목을 모두 통과해야 완료
- UI 전용 Task (Phase 1-2)는 브라우저 시각 확인으로 검증

```ts
// Playwright MCP 테스트 시나리오 예시
// mcp__playwright__browser_navigate → URL 이동
// mcp__playwright__browser_fill_form → 폼 입력
// mcp__playwright__browser_click → 버튼 클릭
// mcp__playwright__browser_snapshot → 결과 확인
```

---

## 개발 워크플로우

1. `docs/ROADMAP.md`에서 현재 Task 확인
2. Task 명세서대로 구현
3. Phase 1-2: 더미 데이터 기반 UI 완성 → 브라우저 확인
4. Phase 3: Playwright MCP 테스트 통과 후 다음 Task 진행
5. Task 완료 시 `docs/ROADMAP.md` 업데이트 (`✅ - 완료`)

---

## 금지 사항

- `lib/supabase/server.ts` 결과를 전역 변수에 저장 금지
- `supabase.auth.getUser()` 사용 금지 → `getClaims()` 사용
- `middleware.ts` 파일 생성 금지 (세션 갱신은 `proxy.ts`가 담당)
- Phase 1-2에서 `types/supabase.ts` 수정 금지
- `components/ui/` 파일 직접 편집 금지 (shadcn CLI로만 추가)
- 컴포넌트 내부에 더미 데이터 하드코딩 금지 (`lib/dummy-data.ts` 사용)
- Phase 3 이전에 Supabase DB 쿼리 코드 작성 금지
