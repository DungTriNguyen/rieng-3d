/** Biến đọc lúc build. Luật ở ADR-002: chưa điền biến thì chỉ ra bản xem thử chặn Google, không tự lấy tên miền. */
type BienBuild = { SITE_URL: string; DEPLOY_ENV: "production" | "preview" };

/** Khi chưa có tên miền: máy đang sửa code, và bản dựng thử của nhánh trên Cloudflare. */
export const TAM: BienBuild = { SITE_URL: "http://localhost:3000", DEPLOY_ENV: "preview" };

/**
 * Được dùng giá trị tạm khi build trên Cloudflare và một trong hai:
 * - là nhánh khác `main`, vì phần dựng thử có bộ biến riêng nên thường chưa được điền;
 * - là `main` nhưng chưa điền biến nào, tức web chưa mở thật. Mới điền một biến thì vẫn dừng, để không sót biến kia.
 */
function duocDungTam(env: Record<string, string | undefined>) {
  if (env.WORKERS_CI !== "1") return false;
  const laNhanhThu = !!env.WORKERS_CI_BRANCH && env.WORKERS_CI_BRANCH !== "main";
  return laNhanhThu || (!env.SITE_URL && !env.DEPLOY_ENV);
}

export function docBienBuild(env: Record<string, string | undefined>): BienBuild {
  const tam = duocDungTam(env) ? TAM : undefined;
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
  if (tam && !env.SITE_URL) {
    console.warn(
      "Chưa đặt SITE_URL: web mở được nhưng chặn Google, và link gửi qua Zalo, Facebook chưa có ảnh. Đặt ở Cloudflare: Settings, Build, Build variables and secrets.",
    );
  }
  return { SITE_URL, DEPLOY_ENV };
}
