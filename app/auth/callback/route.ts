import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { type NextRequest } from "next/server";

/**
 * OAuth(구글 등) 콜백 처리 Route Handler
 *
 * 개념: OAuth 로그인은 PKCE 플로우를 사용한다.
 * 사용자가 구글에서 인증을 마치면 Supabase가 우리 앱의 이 경로로
 * `?code=...`(인증 코드)를 붙여 다시 보내준다.
 * 이 code를 `exchangeCodeForSession`으로 "세션"과 교환해야
 * 비로소 로그인 상태(쿠키에 세션 저장)가 된다.
 *
 * 이메일 확인용 confirm/route.ts는 token_hash + verifyOtp 방식이라
 * code 교환에는 쓸 수 없어 별도 라우트로 분리했다.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  // 구글 인증 후 전달되는 일회용 인증 코드
  const code = searchParams.get("code");
  // 로그인 성공 후 이동할 경로 (미지정 시 /protected)
  const next = searchParams.get("next") ?? "/protected";

  if (code) {
    const supabase = await createClient();

    // code를 세션으로 교환 → 성공 시 쿠키에 세션이 저장된다
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // 인증 성공: 원래 가려던 경로로 이동
      redirect(next);
    } else {
      // 교환 실패: 에러 페이지로 안내
      redirect(`/auth/error?error=${error.message}`);
    }
  }

  // code가 없는 비정상 접근: 에러 페이지로 안내
  redirect(`/auth/error?error=No code provided`);
}
