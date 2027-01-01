import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import boundaries from "eslint-plugin-boundaries";

/** Chiều phụ thuộc: app → features → shared → domain. Chỉ data được đọc content. Kế hoạch mục 5.3. */
const toi = (...types) => types.map((type) => ({ to: { element: { type } } }));

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    plugins: { boundaries },
    settings: {
      "boundaries/include": ["src/**/*"],
      "boundaries/elements": [
        { type: "app", pattern: "src/app/**" },
        { type: "feature", pattern: "src/features/*", capture: ["feature"] },
        { type: "shared", pattern: "src/shared/**" },
        { type: "data", pattern: "src/data/**" },
        { type: "content", pattern: "src/content/**" },
        { type: "domain", pattern: "src/domain/**" },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          policies: [
            { from: { element: { type: "app" } }, allow: toi("app", "feature", "shared", "data", "domain") },
            { from: { element: { type: "feature" } }, allow: toi("feature", "shared", "domain") },
            { from: { element: { type: "shared" } }, allow: toi("shared", "domain") },
            { from: { element: { type: "data" } }, allow: toi("data", "content", "domain") },
            { from: { element: { type: "domain" } }, allow: toi("domain") },
          ],
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          paths: [{ name: "next/link", message: "Dùng LienKet ở shared/ui/lien-ket để giữ ngôn ngữ đang xem." }],
          patterns: [
            { group: ["@/features/*/*"], message: "Chỉ dùng tính năng qua index.ts." },
            { group: ["@/content/*"], message: "Chỉ tầng data được đọc content." },
          ],
        },
      ],
      // Ảnh thu nhỏ sẵn, dùng shared/ui/anh.tsx thay cho next/image.
      "@next/next/no-img-element": "off",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/ban-ts-comment": [
        "error",
        { "ts-ignore": "allow-with-description", minimumDescriptionLength: 10 },
      ],
    },
  },
  {
    files: ["src/data/**", "src/shared/ui/lien-ket.tsx", "tests/**", "scripts/**"],
    rules: { "no-restricted-imports": "off" },
  },
  {
    files: ["src/**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "Literal[value=/#[0-9a-fA-F]{3,8}\\b/]",
          message: "Không viết mã màu cứng, dùng biến màu trong brand/mau.css.",
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    ".open-next/**",
    "**/.wrangler/**",
    "quan-tri/dist/**",
    "next-env.d.ts",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
  ]),
]);
