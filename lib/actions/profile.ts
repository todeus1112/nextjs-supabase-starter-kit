"use server";

// Next.js Server Actions: 서버에서만 실행되는 비동기 함수
// 클라이언트에서 직접 호출 가능하며, 보안적으로 안전
import { createClient } from "@/lib/supabase/server";
import type { Profile, ProfileUpdate } from "@/lib/types/database";

/**
 * 특정 사용자의 프로필을 조회하는 Server Action
 * @param userId - 조회할 사용자의 UUID
 * @returns 프로필 데이터 또는 null
 */
export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) {
    // 행이 없는 경우(PGRST116)는 정상 상황이므로 null 반환
    if (error.code === "PGRST116") return null;
    console.error("[getProfile] 오류:", error.message);
    throw new Error("프로필 조회 중 오류가 발생했습니다.");
  }

  return data as Profile;
}

/**
 * 현재 로그인한 사용자의 프로필을 업데이트하는 Server Action
 * @param userId - 업데이트할 사용자의 UUID
 * @param updates - 변경할 필드와 값
 * @returns 업데이트된 프로필 데이터
 */
export async function updateProfile(
  userId: string,
  updates: ProfileUpdate,
): Promise<Profile> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .update({
      ...updates,
      // updated_at을 현재 시각으로 자동 갱신
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId)
    .select()
    .single();

  if (error) {
    console.error("[updateProfile] 오류:", error.message);
    throw new Error("프로필 업데이트 중 오류가 발생했습니다.");
  }

  return data as Profile;
}
