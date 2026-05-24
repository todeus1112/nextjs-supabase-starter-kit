// 서버 컴포넌트: 인증 확인 및 초기 데이터 로딩을 서버에서 처리
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/actions/profile";
import ProfileForm from "./profile-form";

/**
 * 인증 확인 + 프로필 조회를 담당하는 내부 async 컴포넌트.
 *
 * 개념(Next.js 16 Cache Components): 쿠키 기반 인증(getClaims)이나 DB 조회처럼
 * "요청마다 달라지는(캐시 불가) 데이터"는 반드시 <Suspense> 경계 안에서 읽어야 한다.
 * 그렇지 않으면 정적 프리렌더 중 전체 페이지가 블로킹되어 빌드가 실패한다.
 * 그래서 데이터 로딩 로직을 이 컴포넌트로 분리하고, 아래 페이지에서 <Suspense>로 감싼다.
 */
async function ProfileContent() {
  const supabase = await createClient();

  // 현재 로그인한 사용자 확인
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) {
    redirect("/auth/login");
  }

  const userId = data.claims.sub;
  // 기존 프로필 데이터 조회 (없으면 null)
  const profile = await getProfile(userId);

  // 클라이언트 컴포넌트에 초기 데이터 전달
  return <ProfileForm userId={userId} initialProfile={profile} />;
}

export default function ProfilePage() {
  return (
    <div className="flex w-full max-w-xl flex-1 flex-col gap-8">
      <div>
        <h1 className="mb-1 text-2xl font-bold">프로필 설정</h1>
        <p className="text-sm text-muted-foreground">
          회원 정보를 확인하고 수정할 수 있습니다.
        </p>
      </div>

      {/* 캐시 불가 데이터(인증·프로필 조회)는 Suspense 경계 안에서 로딩 */}
      <Suspense
        fallback={
          <p className="text-sm text-muted-foreground">불러오는 중...</p>
        }
      >
        <ProfileContent />
      </Suspense>
    </div>
  );
}
