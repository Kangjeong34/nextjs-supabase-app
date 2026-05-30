# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this
repository.

## 개발 명령어

```bash
npm run dev           # 개발 서버 시작 (localhost:3000)
npm run build         # 프로덕션 빌드
npm run lint          # ESLint 검사
npm run lint:fix      # ESLint 자동 수정
npm run format        # Prettier 포매팅 (전체)
npm run format:check  # Prettier 검사 (수정 없음)
npm run type-check    # TypeScript 타입 검사
```

## Git Hooks (Husky)

- **pre-commit**: staged 파일에 ESLint autofix + Prettier 자동 적용 (lint-staged)
- **pre-push**: `tsc --noEmit` 전체 타입 검사

## 코드 품질 도구

| 도구        | 설정 파일                | 역할                                                          |
| ----------- | ------------------------ | ------------------------------------------------------------- |
| ESLint v9   | `eslint.config.mjs`      | Flat Config, `simple-import-sort` + `@typescript-eslint` 규칙 |
| Prettier    | `prettier.config.mjs`    | 포매터, `prettier-plugin-tailwindcss` (클래스 정렬)           |
| lint-staged | `lint-staged.config.mjs` | 커밋 시 staged 파일만 선택적 검사                             |

> `types/supabase.ts` 수동 관리: 스키마 변경 시 `Relationships: []` 필드 포함 필수
> (`@supabase/postgrest-js` v2 요구사항)

## 환경 변수 설정

`.env.local` 파일에 아래 두 변수가 필요합니다:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

`lib/utils.ts`의 `hasEnvVars`는 이 변수 존재 여부를 확인해 튜토리얼 UI와 실제 UI를 분기합니다.

## 아키텍처 개요

Next.js 15 App Router + Supabase를 기반으로 한 인증 스타터 킷입니다.

### Supabase 클라이언트 이중 구조

| 파일                     | 용도                                                                                                                                      |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `lib/supabase/server.ts` | Server Component, Route Handler, Server Action에서 사용. `cookies()`로 세션 관리. 매 함수 호출마다 새 인스턴스 생성 필요 (전역 변수 금지) |
| `lib/supabase/client.ts` | `"use client"` 컴포넌트에서 사용. `createBrowserClient` 기반                                                                              |

두 클라이언트 모두 `types/supabase.ts`의 `Database` 제네릭 타입을 적용합니다.

### 인증 흐름

- `proxy.ts` → `lib/supabase/proxy.ts`: 모든 요청에서 세션을 자동 갱신하는 미들웨어 역할
- `/auth/confirm` (Route Handler): 이메일 OTP 토큰 검증 후 리다이렉트
- `/auth/login`, `/auth/sign-up`, `/auth/forgot-password`, `/auth/update-password`: 각 인증 단계
  페이지
- 인증 확인은 `supabase.auth.getClaims()`로 수행 (`getUser()`보다 빠름)

### 보호된 라우트

`/protected` 하위 라우트는 페이지 상단에서 직접 인증을 확인하고 미인증 시 `/auth/login`으로
리다이렉트합니다. 별도 미들웨어 가드는 없습니다.

### 데이터베이스 스키마

`profiles` 테이블 하나가 존재합니다:

- `id` (auth.users와 연결), `email`, `full_name`, `username`, `avatar_url`, `website`, `bio`,
  `created_at`, `updated_at`

타입은 `types/supabase.ts`에 수동 관리됩니다. 스키마 변경 시 이 파일도 함께 업데이트해야 합니다.
`Profile`, `ProfileUpdate` 편의 타입을 export합니다.

### UI 컴포넌트

- shadcn/ui 컴포넌트는 `components/ui/`에 위치
- 새 shadcn 컴포넌트 추가: `npx shadcn@latest add <컴포넌트명>`
- 클래스 병합은 `lib/utils.ts`의 `cn()` 유틸리티 사용
- 다크/라이트 모드는 `next-themes`의 `ThemeProvider`로 관리
