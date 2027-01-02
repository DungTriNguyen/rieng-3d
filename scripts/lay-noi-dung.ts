/**
 * Chạy trước mỗi lần build: lấy bản mới nhất chủ shop đã bấm "Đưa lên web" (ADR-005), chép đè lên src/content/
 * trong máy build của Cloudflare, rồi tải ảnh món chủ shop đã đăng về cắt đủ cỡ như ảnh trong repo.
 * Trên máy đang sửa code thì không tải gì, luôn dùng nội dung trong repo.
 * Ghi public/phien-ban.json để trang quản trị biết web khách đang chạy bản nào.
 */
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { banDangSchema, KHO_BAN_DANG, tepAnhGoc, type BanDang, type PhienBan } from "@/domain/ban-dang";
import type { ThongSoAnh } from "@/domain/mon";
import { dsAnhThat, monSuaSchema } from "@/domain/mon-sua";
import { catAnh, tepDaCat } from "./cat-anh";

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

/** Tải một tệp trên R2, hoặc trả về lý do không lấy được. Không bao giờ đưa khóa vào lời nhắc. */
async function taiTep({ env, tai }: Pick<Viec, "env" | "tai">, tep: string): Promise<Response | { vi: string }> {
  const { CLOUDFLARE_ACCOUNT_ID: taiKhoan, CLOUDFLARE_API_TOKEN: khoa } = env;
  if (!taiKhoan || !khoa) return { vi: "lệnh build không có CLOUDFLARE_ACCOUNT_ID hoặc CLOUDFLARE_API_TOKEN" };
  const api = env.CLOUDFLARE_API_BASE_URL ?? "https://api.cloudflare.com/client/v4";
  try {
    const r = await tai(`${api}/accounts/${taiKhoan}/r2/buckets/${KHO_BAN_DANG.thung}/objects/${tep}`, {
      headers: { authorization: `Bearer ${khoa}` },
      signal: AbortSignal.timeout(30_000),
    });
    return r.ok ? r : { vi: `R2 trả về mã ${r.status}` };
  } catch (e) {
    return { vi: `không tải được từ R2 (${e instanceof Error ? e.name : "lỗi lạ"})` };
  }
}

/** Nơi giữ ảnh đã cắt. Cloudflare giữ thư mục .next/cache giữa các lần build, nên ảnh cũ không phải cắt lại. */
const CACHE_ANH = ".next/cache/anh-that";
const CUNG_LUC = 4;

/** Thiếu một ảnh là dừng build, web khách giữ nguyên bản cũ thay vì lên mạng với ô ảnh trống. */
async function layAnh(v: Pick<Viec, "env" | "goc" | "tai">, monSua: unknown): Promise<Record<string, ThongSoAnh>> {
  const ds = dsAnhThat(monSuaSchema.parse(monSua ?? {}));
  const cache = join(v.goc, CACHE_ANH);
  await Promise.all([cache, join(v.goc, "public/anh")].map((d) => mkdir(d, { recursive: true })));
  const thongSo: Record<string, ThongSoAnh> = {};
  const lam = async ({ tep, ma }: { tep: string; ma: string }) => {
    const soTay = join(cache, `${ma}.json`);
    const cu = await readFile(soTay, "utf8").catch(() => null);
    let t = cu && (JSON.parse(cu) as ThongSoAnh);
    if (!t) {
      const lanDau = await taiTep(v, tepAnhGoc(ma));
      const r = lanDau instanceof Response ? lanDau : await taiTep(v, tepAnhGoc(ma));
      if (!(r instanceof Response)) throw new Error(`Chưa tải được ảnh ${tep}: ${r.vi}.`);
      t = await catAnh(ma, Buffer.from(await r.arrayBuffer()), cache, 3);
      await writeFile(soTay, JSON.stringify(t));
    }
    const [tu, den] = [tepDaCat(ma, t), tepDaCat(tep, t)];
    await Promise.all(tu.map((f, i) => copyFile(join(cache, f), join(v.goc, "public/anh", den[i]!))));
    thongSo[tep] = t;
  };
  const cho = [...ds];
  await Promise.all(
    Array.from({ length: CUNG_LUC }, async () => {
      for (let x = cho.shift(); x; x = cho.shift()) await lam(x);
    }),
  );
  return thongSo;
}

export async function layNoiDung({ env, goc, tai, nhac, batBuoc }: Viec): Promise<PhienBan> {
  let ban: BanDang | null = null;
  if (env.WORKERS_CI === "1") {
    const kq = await taiTep({ env, tai }, KHO_BAN_DANG.tep);
    if (kq instanceof Response) ban = banDangSchema.parse(await kq.json());
    else if (batBuoc) throw new Error(`Chưa lấy được nội dung từ trang quản trị: ${kq.vi}.`);
    else nhac(`Chưa lấy được nội dung từ trang quản trị: ${kq.vi}. Build bằng nội dung trong repo.`);
  }
  const ghi = (tep: string, x: unknown) => writeFile(join(goc, tep), `${JSON.stringify(x, null, 2)}\n`);
  const anhThat = await layAnh({ env, goc, tai }, ban?.tep["mon-sua"]);
  for (const [ten, x] of Object.entries(ban?.tep ?? {})) await ghi(`src/content/${ten}.json`, x);
  if (Object.keys(anhThat).length) {
    const bang = JSON.parse(await readFile(join(goc, "src/content/anh.json"), "utf8")) as Record<string, ThongSoAnh>;
    await ghi("src/content/anh.json", { ...bang, ...anhThat });
  }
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
