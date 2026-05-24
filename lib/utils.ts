import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// 앱 실행에 필수인 Supabase 환경 변수가 모두 설정됐는지 확인하는 플래그
// 미설정 시 proxy 인증 체크와 일부 UI가 비활성화되어, 키 없이도 앱이 동작하도록 한다.
export const hasEnvVars =
  !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
