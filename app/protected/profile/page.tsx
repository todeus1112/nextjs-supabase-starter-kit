// 서버 컴포넌트: 인증 확인 및 초기 데이터 로딩을 서버에서 처리
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getProfile } from "@/lib/actions/profile"
import ProfileForm from "./profile-form"

export default async function ProfilePage() {
  const supabase = await createClient()

  // 현재 로그인한 사용자 확인
  const { data, error } = await supabase.auth.getClaims()
  if (error || !data?.claims) {
    redirect("/auth/login")
  }

  const userId = data.claims.sub
  // 기존 프로필 데이터 조회 (없으면 null)
  const profile = await getProfile(userId)

  return (
    <div className="flex-1 w-full flex flex-col gap-8 max-w-xl">
      <div>
        <h1 className="font-bold text-2xl mb-1">프로필 설정</h1>
        <p className="text-sm text-muted-foreground">
          회원 정보를 확인하고 수정할 수 있습니다.
        </p>
      </div>

      {/* 클라이언트 컴포넌트에 초기 데이터 전달 */}
      <ProfileForm userId={userId} initialProfile={profile} />
    </div>
  )
}
