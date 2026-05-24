"use client";

// 클라이언트 컴포넌트: 폼 상태 관리 및 사용자 인터랙션 처리
import { useState } from "react";
import { updateProfile } from "@/lib/actions/profile";
import type { Profile } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  /** 현재 로그인한 사용자의 UUID */
  userId: string;
  /** 서버에서 조회한 기존 프로필 데이터 (신규 회원이면 null) */
  initialProfile: Profile | null;
};

export default function ProfileForm({ userId, initialProfile }: Props) {
  // 각 입력 필드의 상태 관리
  const [username, setUsername] = useState(initialProfile?.username ?? "");
  const [fullName, setFullName] = useState(initialProfile?.full_name ?? "");
  const [website, setWebsite] = useState(initialProfile?.website ?? "");
  const [bio, setBio] = useState(initialProfile?.bio ?? "");

  // 저장 중 로딩 상태
  const [loading, setLoading] = useState(false);
  // 성공/오류 메시지 상태
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  /**
   * 폼 제출 핸들러
   * Server Action(updateProfile)을 호출해 프로필을 저장
   */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      await updateProfile(userId, {
        username: username || null,
        full_name: fullName || null,
        website: website || null,
        bio: bio || null,
      });
      setMessage({ type: "success", text: "프로필이 저장되었습니다." });
    } catch {
      setMessage({
        type: "error",
        text: "저장 중 오류가 발생했습니다. 다시 시도해 주세요.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* 사용자 닉네임 */}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="username">닉네임 (username)</Label>
        <Input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="my_nickname"
        />
      </div>

      {/* 표시 이름 */}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="full_name">이름</Label>
        <Input
          id="full_name"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="홍길동"
        />
      </div>

      {/* 웹사이트 */}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="website">웹사이트</Label>
        <Input
          id="website"
          type="url"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          placeholder="https://example.com"
        />
      </div>

      {/* 자기소개 */}
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="bio">자기소개</Label>
        <textarea
          id="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="간단한 자기소개를 입력하세요."
          rows={4}
          className="flex w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      {/* 결과 메시지 표시 */}
      {message && (
        <p
          className={`text-sm ${
            message.type === "success" ? "text-green-600" : "text-red-600"
          }`}
        >
          {message.text}
        </p>
      )}

      <Button type="submit" disabled={loading}>
        {loading ? "저장 중..." : "저장하기"}
      </Button>
    </form>
  );
}
