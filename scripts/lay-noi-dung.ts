/**
 * Chạy trước mỗi lần build: lấy bản mới nhất chủ shop đã bấm "Đưa lên web" (ADR-005), chép đè lên src/content/
 * trong máy build của Cloudflare. Trên máy đang sửa code thì không tải gì, luôn dùng nội dung trong repo.
 * Ghi public/phien-ban.json để trang quản trị biết web khách đang chạy bản nào.
 */
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { banDangSchema, KHO_BAN_DANG, type BanDang, type PhienBan } from "@/domain/ban-dang";

/**
 * false: chưa lấy được thì build bằng nội dung trong repo và nhắc, vì trang quản trị chưa chạy trên mạng.
 * Đổi thành true sau lần đưa lên đầu tiên thành công, để lỗi tải không làm web lùi về bản cũ.
 */
const BAT_BUOC = false;

type Viec = {
  env: Record<string, string | undefined>;
  /** Thư mục gốc của repo. */
  goc: string;
  tai: typeof fetch;
  nhac: (chu: string) => void;
  batBuoc: boolean;
};

/** Trả về nội dung tệp, hoặc lý do không lấy được. Không bao giờ đưa khóa vào lời nhắc. */
async function taiBan({ env, tai }: Pick<Viec, "env" | "tai">): Promise<{ than: unknown } | { vi: string }> {
  const { CLOUDFLARE_ACCOUNT_ID: taiKhoan, CLOUDFLARE_API_TOKEN: khoa } = env;
  if (!taiKhoan || !khoa) return { vi: "lệnh build không có CLOUDFLARE_ACCOUNT_ID hoặc CLOUDFLARE_API_TOKEN" };
  const api = env.CLOUDFLARE_API_BASE_URL ?? "https://api.cloudflare.com/client/v4";
  try {
    const r = await tai(`${api}/accounts/${taiKhoan}/r2/buckets/${KHO_BAN_DANG.thung}/objects/${KHO_BAN_DANG.tep}`, {
      headers: { authorization: `Bearer ${khoa}` },
      signal: AbortSignal.timeout(30_000),
    });
    return r.ok ? { than: await r.json() } : { vi: `R2 trả về mã ${r.status}` };
  } catch (e) {
    return { vi: `không tải được từ R2 (${e instanceof Error ? e.name : "lỗi lạ"})` };
  }
}

export async function layNoiDung({ env, goc, tai, nhac, batBuoc }: Viec): Promise<PhienBan> {
  let ban: BanDang | null = null;
  if (env.WORKERS_CI === "1") {
    const kq = await taiBan({ env, tai });
    if ("than" in kq) ban = banDangSchema.parse(kq.than);
    else if (batBuoc) throw new Error(`Chưa lấy được nội dung từ trang quản trị: ${kq.vi}.`);
    else nhac(`Chưa lấy được nội dung từ trang quản trị: ${kq.vi}. Build bằng nội dung trong repo.`);
  }
  const ghi = (tep: string, x: unknown) => writeFile(join(goc, tep), `${JSON.stringify(x, null, 2)}\n`);
  for (const [ten, x] of Object.entries(ban?.tep ?? {})) await ghi(`src/content/${ten}.json`, x);
  const phienBan = {
    ban: ban?.ban ?? 0,
    luc: ban?.luc ?? null,
    diaChi: env.SITE_URL?.replace(/\/+$/, "") || null,
  } satisfies PhienBan;
  await ghi("public/phien-ban.json", phienBan);
  return phienBan;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { ban } = await layNoiDung({
    env: process.env,
    goc: process.cwd(),
    tai: fetch,
    nhac: console.warn,
    batBuoc: BAT_BUOC,
  });
  console.log(ban ? `nội dung: bản số ${ban} từ trang quản trị` : "nội dung: lấy trong repo");
}
