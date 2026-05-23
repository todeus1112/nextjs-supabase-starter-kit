# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

Next.js (App Router) + Supabase 기반 웹 애플리케이션. Supabase 공식 스타터 킷(`create-next-app --example with-supabase`)을 기반으로 시작했으며, 쿠키 기반 인증과 프로필 관리 기능이 추가되어 있다.

- React 19, Next.js (latest), TypeScript
- Supabase 인증: `@supabase/ssr` (쿠키 기반 세션)
- 스타일링: Tailwind CSS v3 + shadcn/ui (new-york 스타일, lucide 아이콘)
- 테마: `next-themes` (system/light/dark)

## 명령어

```bash
npm run dev      # 개발 서버 (http://localhost:3000)
npm run build    # 프로덕션 빌드
npm run start    # 프로덕션 서버
npm run lint     # ESLint (eslint-config-next)
```

테스트 프레임워크는 아직 설정되어 있지 않다.

## 환경 변수

앱 실행에 필수인 변수 (`.env.local`에 설정):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — 신규 publishable 키 또는 레거시 anon 키 모두 사용 가능

> 루트의 `.env.example`은 Task Master(AI 도구)용 API 키 템플릿이며, 위 Supabase 변수와는 무관하다.

`lib/utils.ts`의 `hasEnvVars`는 두 변수의 존재 여부를 확인한다. 미설정 시 proxy 인증 체크와 일부 UI가 비활성화되어, 키 없이도 앱이 동작하도록 되어 있다(스타터 킷 튜토리얼 잔재).

## 아키텍처

### Supabase 클라이언트 — 환경별 3종 (중요)

용도에 따라 반드시 맞는 클라이언트를 사용해야 한다. Fluid Compute 환경 때문에 **클라이언트를 전역 변수에 저장하지 말고 매 요청마다 새로 생성**한다.

- `lib/supabase/server.ts` — 서버 컴포넌트/Server Action/Route Handler용. `cookies()` 사용, `async`. Server Component에서 쿠키 set이 실패하는 경우는 의도적으로 무시(proxy가 세션 갱신을 담당).
- `lib/supabase/client.ts` — 클라이언트 컴포넌트(브라우저)용.
- `lib/supabase/proxy.ts` — proxy(미들웨어)에서 세션 갱신 + 인증 리다이렉트 처리.

### Proxy 기반 인증 흐름

- 루트의 `proxy.ts`가 Next.js 미들웨어 진입점(`updateSession` 호출). `matcher`로 정적 파일을 제외한 모든 경로에 적용.
- `lib/supabase/proxy.ts`의 `updateSession`은 **모든 요청에서 `supabase.auth.getClaims()`를 호출해 세션을 갱신**한다. `createServerClient`와 `getClaims()` 사이에 코드를 넣지 말 것 — 사용자가 무작위로 로그아웃되는 디버깅하기 어려운 버그가 발생한다.
- 로그인하지 않은 사용자가 `/`, `/login`, `/auth/*` 외 경로 접근 시 `/auth/login`으로 리다이렉트.
- `updateSession`은 반환된 `supabaseResponse` 객체를 반드시 그대로 반환해야 한다(쿠키 동기화).

### 인증 페이지

`app/auth/` 아래에 로그인/회원가입/비밀번호 찾기/재설정 등이 위치하며, 폼은 `components/`의 클라이언트 컴포넌트(`login-form.tsx` 등)로 분리되어 있다. 이메일 OTP 확인은 `app/auth/confirm/route.ts`에서 `verifyOtp`로 처리.

서버에서 인증 확인 시 `supabase.auth.getClaims()`를 사용하며, claims의 `sub`이 사용자 UUID다.

### 보호된 영역과 데이터 흐름 (프로필 기능 예시)

`app/protected/`는 인증 사용자 전용 영역. 프로필 기능이 이 프로젝트의 커스텀 코드 패턴을 보여준다:

- `app/protected/profile/page.tsx` — 서버 컴포넌트. 인증 확인 후 `getProfile`로 초기 데이터를 서버에서 로딩하여 클라이언트 폼에 props로 전달.
- `app/protected/profile/profile-form.tsx` — 클라이언트 컴포넌트(폼 상호작용).
- `lib/actions/profile.ts` — `"use server"` Server Actions(`getProfile`/`updateProfile`). Supabase `profiles` 테이블 CRUD. 조회 시 `PGRST116`(행 없음)은 정상으로 보고 `null` 반환.
- `lib/types/database.ts` — `profiles` 테이블과 1:1 매핑되는 `Profile`/`ProfileUpdate` 타입.

**새 기능 추가 시 이 패턴을 따른다**: 서버 컴포넌트에서 인증·초기 로딩 → 클라이언트 컴포넌트에서 상호작용 → Server Action으로 mutation → `lib/types/database.ts`에 타입 정의.

### 경로 별칭

`@/*`는 프로젝트 루트 기준(`tsconfig.json`). shadcn 별칭: `@/components`, `@/components/ui`, `@/lib`, `@/lib/utils`, `@/hooks`.

## 컨벤션

- 응답/주석/커밋 메시지: 한국어. 변수·함수명: 영어.
- 들여쓰기 2칸.
- 로깅에 `console.log` 대신 적절한 로깅을 사용(현재 에러는 `console.error`로 처리 중).
- 초보자 친화적으로, 함수와 비자명한 로직에 개념·이유 주석을 단다(`lib/actions/profile.ts`, `lib/types/database.ts` 참고).

## 참고

- shadcn/ui 컴포넌트는 `components/ui/`에 위치. 추가 컴포넌트는 shadcn CLI 또는 MCP로 설치.
- Supabase 작업 시 스키마 변경 전 `list_tables`로 구조 확인, 디버깅 시 `get_logs`/`get_advisors` 우선 활용(Supabase MCP 사용 가능).
