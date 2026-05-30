# 모임 이벤트 관리 웹 개발 로드맵

전용 링크 하나로 모임 참여자를 모집하고 관리하는 주최자 중심의 이벤트 관리 MVP

## 개요

모임 이벤트 관리 웹은 회식·친구모임·정기모임을 주최하는 일반인 호스트를 위한 **링크 기반 참여자
모집·관리 서비스**로 다음 기능을 제공합니다:

- **이벤트 관리**: 제목·장소·날짜·정원을 입력해 이벤트를 생성하고, 수정·상태
  변경(모집중/마감/종료)을 수행합니다.
- **참여 신청 관리**: 비로그인 참여자가 공유 링크로 신청하고, 호스트가 대기/확정/거절 상태로
  관리하며 정원 초과 시 자동 차단합니다.
- **공지사항 관리**: 호스트가 이벤트별 공지를 작성·수정·삭제하고, 참여자도 공지를 열람할 수
  있습니다.

> **재사용 전제**: 본 프로젝트는 기존 Next.js 15 + Supabase 인증 스타터 킷 위에 기능을 추가합니다.
> 이메일/Google OAuth 로그인, 프로필 CRUD, Supabase 클라이언트 이중 구조(`server.ts`/`client.ts`),
> 세션 미들웨어(`proxy.ts`), shadcn/ui 컴포넌트, 보호된 라우트 패턴(`/protected/*`)을 그대로
> 재사용합니다.

## 기술 스택

- **프레임워크**: Next.js 16.2.6 (App Router), React 19.2.6
- **언어**: TypeScript 5.9.3
- **백엔드/DB**: Supabase (`supabase-js` 2.106.2 / `ssr` 0.10.3, PostgreSQL + RLS + Auth)
- **스타일링**: TailwindCSS 3.4.19, shadcn/ui
- **테스트**: Playwright MCP (E2E 및 API 통합 테스트)

## 개발 전략

UI/UX를 더미 데이터로 먼저 완성해 사용자 플로우와 보완점을 빠르게 파악한 뒤, 검증된 화면을 기준으로
데이터베이스 스키마를 확정하고 Supabase에 연동합니다. 이를 통해 DB 설계의 재작업을 최소화하고
프론트엔드/백엔드 작업을 명확히 분리합니다.

## 개발 워크플로우

1. **작업 계획**
   - 기존 코드베이스를 학습하고 현재 상태를 파악
   - 새로운 작업을 포함하도록 `ROADMAP.md` 업데이트
   - 우선순위 작업은 마지막 완료된 작업 다음에 삽입

2. **작업 생성**
   - 기존 코드베이스를 학습하고 현재 상태를 파악
   - 고수준 명세서, 관련 파일, 수락 기준, 구현 단계 포함
   - API/비즈니스 로직 작업 시 "## 테스트 체크리스트" 섹션 필수 포함 (Playwright MCP 테스트 시나리오
     작성)
   - 새 작업의 경우 빈 박스로 작성하고 변경 사항 요약은 비워둠

3. **작업 구현**
   - 작업 파일의 명세서를 따름
   - 기능과 기능성 구현
   - API 연동 및 비즈니스 로직 구현 시 Playwright MCP로 테스트 수행 필수
   - 각 단계 후 작업 파일 내 단계 진행 상황 업데이트
   - 구현 완료 후 Playwright MCP를 사용한 E2E 테스트 실행
   - 테스트 통과 확인 후 다음 단계로 진행
   - 각 단계 완료 후 중단하고 추가 지시를 기다림

4. **로드맵 업데이트**
   - 로드맵에서 완료된 작업을 ✅로 표시

## 개발 단계

### Phase 1: 애플리케이션 골격 구축

전체 라우트 구조와 빈 페이지 껍데기를 우선 완성하고, UI 개발에만 사용할 로컬 타입과 더미 데이터를
준비합니다. 실제 로직이나 DB 연동 없이 앱 전체 플로우를 클릭으로 체험할 수 있도록 합니다.

- **Task 001: 라우트 구조 및 빈 페이지 골격 생성** - 우선순위
  - 호스트 라우트(로그인 필수)를 `/protected/events` 하위에 배치
    - `/protected/events` (이벤트 목록 - F004)
    - `/protected/events/new` (이벤트 생성 - F001)
    - `/protected/events/[id]` (이벤트 상세 호스트뷰 - F005)
    - `/protected/events/[id]/edit` (이벤트 수정 - F002, F003)
    - `/protected/events/[id]/participants` (참여자 목록 - F008~F010)
    - `/protected/events/[id]/announcements` (공지 목록 - F014, F015)
    - `/protected/events/[id]/announcements/new` (공지 작성 - F012)
    - `/protected/events/[id]/announcements/[announcementId]/edit` (공지 수정 - F013)
  - 공개 라우트(비로그인 가능)를 `/events/[id]`에 배치 (참여자뷰 - F006, F007, F015)
  - 각 페이지에 "준비 중" 플레이스홀더와 페이지 제목만 포함한 빈 컴포넌트 생성
  - 호스트 영역 공통 레이아웃 골격 작성 (네비게이션, 브레드크럼)

- **Task 002: UI용 로컬 타입 정의 및 더미 데이터 준비**
  - DB 연동 없이 UI 개발에만 사용할 로컬 TypeScript 인터페이스 정의 (`types/event.ts`)
  - `Event`, `EventParticipant`, `EventAnnouncement` 인터페이스 정의
  - 이벤트 상태(`recruiting`/`closed`/`ended`), 참여 상태(`pending`/`confirmed`/`rejected`)를 union
    타입 상수로 정의 (`lib/constants.ts`)
  - `lib/dummy-data.ts`에 더미 이벤트/참여자/공지 데이터 및 조회 헬퍼 작성
  - 테이블 간 관계(events 1:N participants, events 1:N announcements)를 인터페이스 구조에 반영
  - ⚠️ Supabase 스키마 타입(`types/supabase.ts`) 수정은 Phase 3에서 수행 (UI 검증 후 확정)

### Phase 2: UI/UX 완성 (더미 데이터 활용)

모든 페이지를 더미 데이터로 완성합니다. 디자인 시스템을 확립하고 사용자 플로우를 끝까지 검증해 DB
설계 전에 보완점을 파악합니다. 백엔드 연동 없이 UI를 독립적으로 완성할 수 있습니다.

- **Task 003: 공통 컴포넌트 구현**
  - 추가 필요한 shadcn/ui 컴포넌트 설치 (`textarea`, `select`, `dialog`, `tabs`, `table`,
    `sonner`(toast))
  - 도메인 공통 컴포넌트 구현
    - `EventCard` (목록용 카드), `EventStatusBadge` (상태 배지), `ParticipantStatusBadge`
    - `EmptyState` (빈 목록 안내), `PageHeader` (페이지 제목+액션 영역)
  - Task 002의 더미 데이터(`lib/dummy-data.ts`)와 컴포넌트 연결
  - 디자인 토큰 및 스타일 가이드 확립 (간격, 색상, 타이포그래피)

- **Task 004: 이벤트 관리 UI 완성 (더미 데이터)**
  - 이벤트 목록 페이지: 더미 이벤트를 최신순 카드 그리드로 표시, 상태 배지, 빈 상태 처리 (F004)
  - 이벤트 생성 페이지: 제목·설명·장소·날짜·최대 인원 입력 폼 + 클라이언트 유효성 검사 (F001, F011)
  - 이벤트 수정 페이지: 생성 폼 재사용 + 상태 변경 셀렉트(모집중/마감/종료) (F002, F003, F011)
  - 이벤트 상세 호스트뷰: 전체 정보 + 참여자/공지 바로가기 액션 (F005)
  - 반응형 디자인 및 모바일 최적화 적용

- **Task 005: 참여자 관리 및 참여자뷰 UI 완성 (더미 데이터)**
  - 참여자 목록 페이지: 상태별 탭/필터(대기·확정·거절), 테이블 표시, 확정/거절 버튼 (F008~F010)
  - 이벤트 상세 참여자뷰(공개): 이벤트 정보 + 공지 미리보기 + 참여 신청
    폼(이름·연락처·참석여부·메시지) (F006, F007, F015)
  - 정원 초과 시 신청 폼 비활성화 및 "마감" 안내 UI (F011)
  - 신청 완료 안내 화면 구현
  - 비로그인 환경에서도 접근 가능한 레이아웃 구성

- **Task 006: 공지사항 관리 UI 완성 (더미 데이터)**
  - 공지 목록 페이지: 최신순 목록, 수정/삭제 액션, 삭제 확인 다이얼로그 (F014, F015)
  - 공지 작성 페이지: 제목·내용 입력 폼 (F012)
  - 공지 수정 페이지: 작성 폼 재사용 + 기존 값 프리필 (F013)
  - 호스트뷰/참여자뷰 양쪽에서 공지 목록 렌더링 검증 (F015)
  - 전체 사용자 플로우 네비게이션 검증 (목록 → 생성 → 상세 → 참여자/공지)

### Phase 3: 데이터베이스 설계 및 Supabase 연동

UI/UX 검증으로 확정된 데이터 모델을 기준으로 데이터베이스 스키마를 설계하고, 더미 데이터를 실제
Supabase 데이터로 교체합니다. RLS 정책을 적용하고 비즈니스 로직과 권한 제어를 구현합니다. 각 Task는
Playwright MCP 테스트로 검증합니다.

- **Task 007: 데이터베이스 스키마 설계 및 타입 정의** - 우선순위
  - UI 검증 후 확정된 데이터 모델을 기준으로 `events`, `event_participants`, `event_announcements`
    3개 테이블 스키마 설계 (마이그레이션 SQL 작성, 적용은 Task 008)
  - `types/supabase.ts`에 3개 테이블 타입 추가 (`Relationships: []` 필드 포함 필수)
  - `Event`, `EventInsert`, `EventUpdate`, `EventParticipant`, `EventAnnouncement` 등 편의 타입
    export
  - 로컬 타입(`types/event.ts`)을 Supabase 타입으로 교체하고 UI 코드의 import 경로 정리
  - 테이블 간 관계(events 1:N participants, events 1:N announcements) 명시
  - 공통 데이터 접근 레이어 골격 설계 (`lib/events/` 디렉터리, 함수 시그니처만 정의, 구현은 Task
    009~011)
    - `getEvents()`, `getEventById()`, `createEvent()`, `updateEvent()`, `updateEventStatus()`
    - `getParticipants()`, `createParticipant()`, `confirmParticipant()`, `rejectParticipant()`
    - `getAnnouncements()`, `createAnnouncement()`, `updateAnnouncement()`, `deleteAnnouncement()`

- **Task 008: 데이터베이스 마이그레이션 및 RLS 정책 적용**
  - Task 007 스키마를 Supabase에 마이그레이션 적용 (`events`, `event_participants`,
    `event_announcements`)
  - RLS 정책 구현
    - `events`: SELECT 공개 / INSERT·UPDATE·DELETE는 `host_id = auth.uid()`만
    - `event_participants`: SELECT는 이벤트 host만 / INSERT 공개(비로그인) / UPDATE·DELETE는 host만
    - `event_announcements`: SELECT 공개 / INSERT·UPDATE·DELETE는 host만
  - 외래키 및 인덱스(`event_id`, `host_id`, `created_at`) 설정
  - 마이그레이션 적용 후 `types/supabase.ts` 검증 및 동기화

  #### 테스트 체크리스트
  - [ ] RLS: 익명 사용자가 events SELECT 가능한지 확인
  - [ ] RLS: 비호스트 로그인 사용자가 타인 이벤트 UPDATE 시 차단되는지 확인
  - [ ] RLS: 익명 사용자가 event_participants INSERT 가능한지 확인
  - [ ] RLS: 비호스트가 event_participants SELECT 시 차단되는지 확인

- **Task 009: 이벤트 관리 기능 연동**
  - 더미 데이터를 실제 데이터 접근 함수(Task 007 골격) 구현으로 교체
  - 이벤트 생성/수정/상태 변경 Server Action 구현 및 호스트 소유권 검증
  - 이벤트 목록 조회를 `host_id` 기준 최신순으로 구현 (F004)
  - 참여자뷰 공개 조회 구현 (F006)
  - 폼 제출 후 `revalidatePath` 및 리다이렉트 처리

  #### 테스트 체크리스트
  - [ ] 로그인 후 이벤트 생성 → 목록에 노출되는 전체 플로우 (Playwright MCP)
  - [ ] 이벤트 수정 후 상세 페이지 반영 확인
  - [ ] 상태를 "마감"으로 변경 시 배지 및 동작 변화 확인
  - [ ] 비로그인 사용자가 공유 링크로 참여자뷰 접근 가능 확인
  - [ ] 서버 측 유효성 검사 실패 시 에러 메시지 노출 확인

- **Task 010: 참여 신청 및 참여자 관리 기능 연동**
  - 참여 신청 INSERT 구현 (비로그인 가능, 초기 상태 `pending`) (F007)
  - 정원 초과 검증 로직 구현: 확정(`confirmed`) 인원이 `max_capacity` 도달 시 신청 차단 (F011)
  - 참여자 목록 상태별 조회 및 필터링 구현 (host 전용) (F008)
  - 참여자 확정/거절 Server Action 구현 및 호스트 권한 검증 (F009, F010)
  - 확정 처리 시 정원 재검증(동시성 고려)

  #### 테스트 체크리스트
  - [ ] 비로그인 상태에서 참여 신청 폼 제출 성공 (Playwright MCP)
  - [ ] 정원이 가득 찼을 때 신청 차단되는지 확인 (엣지 케이스)
  - [ ] 호스트가 대기 신청자를 확정 → 상태 변경 반영 확인
  - [ ] 호스트가 확정 상태 신청자를 거절 → 정원 자동 회복 확인
  - [ ] 비호스트가 참여자 목록 접근 시 차단 확인

- **Task 011: 공지사항 관리 기능 연동**
  - 공지 작성/수정/삭제 Server Action 구현 및 호스트 권한 검증 (F012~F014)
  - 공지 목록 최신순 조회 구현 (호스트뷰·참여자뷰 공통) (F015)
  - 삭제 시 확인 다이얼로그 연동 및 `revalidatePath` 처리
  - 참여자뷰에서 공지 공개 열람 검증

  #### 테스트 체크리스트
  - [ ] 호스트가 공지 작성 → 목록 및 참여자뷰 양쪽 노출 확인 (Playwright MCP)
  - [ ] 공지 수정 후 내용 반영 확인
  - [ ] 공지 삭제 후 목록에서 제거 확인
  - [ ] 비로그인 참여자가 공지 열람 가능 확인
  - [ ] 비호스트가 공지 작성/삭제 시도 시 차단 확인

- **Task 012: 핵심 기능 통합 테스트**
  - Playwright MCP로 호스트 전체 여정 E2E 테스트 (로그인 → 생성 → 참여자 확정 → 공지 작성)
  - Playwright MCP로 참여자 전체 여정 E2E 테스트 (공유 링크 → 정보 확인 → 신청 → 완료)
  - 권한 경계 테스트 (비호스트/비로그인 접근 차단 일괄 검증)
  - 에러 핸들링 및 엣지 케이스 테스트 (정원 초과, 종료된 이벤트 신청, 존재하지 않는 이벤트 ID)

  #### 테스트 체크리스트
  - [ ] 호스트 여정 전체 플로우 통과 (Playwright MCP)
  - [ ] 참여자 여정 전체 플로우 통과 (Playwright MCP)
  - [ ] 권한 없는 접근 시 적절한 리다이렉트/에러 처리 확인
  - [ ] 종료/마감 이벤트에 대한 신청 차단 확인
  - [ ] 잘못된 이벤트 ID 접근 시 404 처리 확인

### Phase 4: 고급 기능 및 최적화

사용자 경험을 향상하고 성능을 최적화합니다. 배포 준비를 완료합니다.

- **Task 013: 사용자 경험 향상**
  - 공유 링크 복사 버튼 및 카카오톡 공유용 OG 메타태그 구현
  - 로딩 스켈레톤 및 `loading.tsx`, 에러 바운더리(`error.tsx`) 적용
  - toast 알림으로 생성/수정/삭제 피드백 강화
  - 이벤트 목록 상태별 필터 및 검색 (선택)
  - 참여 신청 시 호스트 알림(이메일/실시간) 기반 마련 (선택)

- **Task 014: 성능 최적화 및 배포**
  - Server Component 캐싱 전략 및 `revalidate` 정책 정리
  - 정원 카운트 등 자주 조회되는 집계 쿼리 최적화 (DB 뷰 또는 인덱스)
  - Supabase advisor로 보안/성능 점검 및 RLS 누락 확인
  - CI/CD 파이프라인 구성 (lint, type-check, build, Playwright E2E)
  - 프로덕션 배포 및 모니터링/로깅 설정

## 진행 상황 추적

| Phase                             | 상태 | 비고                             |
| --------------------------------- | ---- | -------------------------------- |
| Phase 1: 애플리케이션 골격 구축   | 대기 | 라우트 골격 + UI용 로컬 타입     |
| Phase 2: UI/UX 완성               | 대기 | 더미 데이터 기반                 |
| Phase 3: DB 설계 및 Supabase 연동 | 대기 | UI 검증 후 DB 스키마 확정 + 연동 |
| Phase 4: 고급 기능 및 최적화      | 대기 | UX 향상 + 배포                   |

> **상태 표기**: Task 완료 시 제목 뒤에 `✅ - 완료`, 즉시 착수 작업은 `- 우선순위`, 세부 구현 완료
> 시 체크박스 `✅` 표시. Phase 전체 완료 시 Phase 제목 뒤에 `✅` 추가.
