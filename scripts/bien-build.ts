/** Biến đọc lúc build. Luật ở ADR-002: bản của `main` thiếu biến thì dừng, không tự lấy tên miền mặc định. */
type BienBuild = { SITE_URL: string; DEPLOY_ENV: "production" | "preview" };

/** Khi chưa có tên miền: máy đang sửa code, và bản dựng thử của nhánh trên Cloudflare. */
export const TAM: BienBuild = { SITE_URL: "http://localhost:3000", DEPLOY_ENV: "preview" };

/**
 * Cloudflare dựng thử từng nhánh, và phần dựng thử có bộ biến riêng nên thường chưa được điền.
 * Bản đó không phải web của khách, nên thiếu biến thì dùng giá trị tạm và chặn Google.
 */
function laNhanhThu(env: Record<string, string | undefined>) {
  return env.WORKERS_CI === "1" && !!env.WORKERS_CI_BRANCH && env.WORKERS_CI_BRANCH !== "main";
}

export function docBienBuild(env: Record<string, string | undefined>): BienBuild {
  const tam = laNhanhThu(env) ? TAM : undefined;
  const SITE_URL = (env.SITE_URL || tam?.SITE_URL)?.replace(/\/+$/, "");
  const DEPLOY_ENV = env.DEPLOY_ENV || tam?.DEPLOY_ENV;

  if (!SITE_URL || !URL.canParse(SITE_URL)) {
    throw new Error(
      "Thiếu SITE_URL lúc build, ví dụ https://tenmien.vn. Trên máy: chép .env.example thành .env rồi sửa. Trên Cloudflare: Settings, Build, Build variables and secrets.",
    );
  }
  if (DEPLOY_ENV !== "production" && DEPLOY_ENV !== "preview") {
    throw new Error('DEPLOY_ENV phải là "production" (cho lên Google) hoặc "preview" (chặn Google).');
  }
  if (DEPLOY_ENV === "production" && !SITE_URL.startsWith("https://")) {
    throw new Error("Bản production phải có SITE_URL bắt đầu bằng https://");
  }
  return { SITE_URL, DEPLOY_ENV };
}
