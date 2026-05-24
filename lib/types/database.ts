/**
 * profiles 테이블의 TypeScript 타입 정의
 * Supabase public.profiles 테이블과 1:1 매핑
 */
export type Profile = {
  /** auth.users.id와 동일한 UUID (Primary Key) */
  id: string;
  /** 사용자 닉네임 (유니크) */
  username: string | null;
  /** 실명 또는 표시 이름 */
  full_name: string | null;
  /** 프로필 이미지 URL */
  avatar_url: string | null;
  /** 개인 웹사이트 URL */
  website: string | null;
  /** 자기소개 */
  bio: string | null;
  /** 프로필 생성 시각 */
  created_at: string;
  /** 프로필 마지막 수정 시각 */
  updated_at: string;
};

/**
 * 프로필 업데이트 시 사용하는 타입
 * id, created_at은 변경 불가이므로 제외
 */
export type ProfileUpdate = Partial<
  Omit<Profile, "id" | "created_at" | "updated_at">
>;
