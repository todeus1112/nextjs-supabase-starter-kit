import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";
// Prettier와 충돌하는 포맷 관련 ESLint 규칙을 끄기 위한 설정
// (반드시 배열 마지막에 위치해야 다른 규칙을 덮어쓸 수 있음)
import eslintConfigPrettier from "eslint-config-prettier";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  // 빌드 산출물·의존성 등 검사 대상에서 제외(자동 생성 파일 린트 방지)
  // flat config에서 ignores만 가진 객체는 전역 무시 규칙으로 동작한다.
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
    ],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  // 포맷팅은 Prettier가 전담하므로 ESLint의 포맷 규칙은 비활성화
  eslintConfigPrettier,
];

export default eslintConfig;
