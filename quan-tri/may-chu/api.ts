import { z } from "zod";
import { kiemNoiDung } from "@/data";
import { TEP_GOC } from "@/data/tep";
import { KHO_BAN_DANG, phienBanSchema, type BanDang } from "@/domain/ban-dang";
import { cuaHangSchema } from "@/domain/cua-hang";
import { dieuKhoanSchema } from "@/domain/dieu-khoan";
import { giaNhomSchema, loiGiaNhom } from "@/domain/gia-nhom";
import { loiMauHet, mauHetSchema } from "@/domain/mau-het";
import type { ChuMon, KieuKhac, TrangThaiMon } from "@/domain/mon";
import { loiMonSua, monSuaSchema, type MonSua } from "@/domain/mon-sua";
import { DS_TEP_SUA, laTepSua, type TepSua } from "@/domain/tep-sua";
import type { DanhMuc, KetQuaDuaLen, LoiO, TepDaLuu, TrangThai } from "../chung/api";
import { anhThieu, xuLyAnh } from "./anh";
import type { Env } from "./env";
import { banMoiNhat, docNhap, ghiNhap, taoBang, themBan, type Nhap } from "./kho-nhap";

/** Kiểm ngay lúc lưu, để báo đúng ô. Lúc đưa lên thì cả bộ nội dung được kiểm lại một lần nữa. */
const LUOC_DO: Record<TepSua, z.ZodType> = {
  "mon-sua": monSuaSchema,
  "mau-het": mauHetSchema,
  "gia-nhom": giaNhomSchema,
  "dieu-khoan": dieuKhoanSchema,
  "cua-hang": cuaHangSchema,
};

/** Đọc thẳng bản trong repo, đã được kiểm lúc build. Dựng lại cả kho chỉ để lấy vài tên là phí giờ CPU của Worker. */
const MAU = TEP_GOC["mau-nhua"];
const MON = TEP_GOC.mon.map((m) => ({ ...m, trangThai: m.trangThai as TrangThaiMon, datNhom: m.datNhom ?? false }));
const MON_EN: Record<string, ChuMon> = TEP_GOC["en/mon"];

const chuMon = (m: ChuMon): ChuMon => {
  const { ten, cauTa, moTa, deLamGi, cachLam, luuY, kichThuoc, nhua, seo } = m;
  return { ten, cauTa, moTa, deLamGi, cachLam, luuY, kichThuoc, nhua, seo };
};
const DANH_MUC: Omit<DanhMuc, "nhom"> = {
  mau: MAU.map(({ id, ten, hex }) => ({ id, ten, hex })),
  mon: MON.map((m) => ({
    slug: m.slug,
    ma: m.ma,
    giaTu: m.giaTu ?? false,
    kieu: m.kieu.map((k) => k.id as KieuKhac),
    mau: m.mau,
    goc: {
      trangThai: m.trangThai,
      gia: m.gia,
      cong: Object.fromEntries(m.kieu.map((k) => [k.id, "cong" in k ? (k.cong ?? 0) : 0])),
      soNgay: m.soNgay as [number, number],
      vi: chuMon(m),
      en: chuMon(MON_EN[m.slug]!),
      anh: {},
      that: false,
      ngayInThu: null,
      capNhat: m.capNhat,
    },
  })),
};

/** Nội dung đang sửa của một tệp, chưa sửa thì là bản trong repo. Nháp đã qua lược đồ lúc lưu nên không kiểm lại. */
type DsNhap = Partial<Record<TepSua, Nhap>>;
const dangSua = (nhap: DsNhap, t: TepSua): unknown => nhap[t]?.noiDung ?? TEP_GOC[t];

/** Các món với tên và giá đang sửa. */
const monDangSua = (sua: MonSua) =>
  MON.map((m) => ({ ...m, ten: sua[m.slug]?.vi.ten ?? m.ten, gia: sua[m.slug]?.gia ?? m.gia }));

function danhMuc(nhap: DsNhap): DanhMuc {
  const nhom = monDangSua(dangSua(nhap, "mon-sua") as MonSua).filter((m) => m.datNhom);
  return { ...DANH_MUC, nhom: nhom.map(({ slug, ten, gia }) => ({ slug, ten, gia })) };
}

/** Luật phải nhìn sang mục khác mới biết đúng sai. So với bản đang sửa của mục đó, vì cả hai sẽ lên web cùng lúc. */
function kiemCheo(ten: TepSua, x: unknown, nhap: DsNhap): LoiO[] {
  const mon = monDangSua((ten === "mon-sua" ? x : dangSua(nhap, "mon-sua")) as MonSua);
  if (ten === "gia-nhom") return loiGiaNhom(giaNhomSchema.parse(x), mon);
  if (ten === "mon-sua") return loiMonSua(x as MonSua, mon, giaNhomSchema.parse(dangSua(nhap, "gia-nhom")));
  const chu = ten === "mau-het" && loiMauHet(mauHetSchema.parse(x), MAU, mon);
  return chu ? [{ o: "", chu }] : [];
}

const luuSchema = z.object({ noiDung: z.unknown(), lan: z.int().nonnegative() });

const tra = (than: TrangThai | DanhMuc | TepDaLuu | KetQuaDuaLen | { loi: LoiO[] }, status = 200) =>
  Response.json(than, { status, headers: { "cache-control": "no-store" } });
const loi = (status: number, chu: string) => tra({ loi: [{ o: "", chu }] }, status);

/** Bản trong repo cũng cho qua lược đồ, để thứ tự các mục giống bản nháp rồi mới so. */
const goc = (t: TepSua) => LUOC_DO[t].parse(TEP_GOC[t]);

function daSua(nhap: DsNhap, dang: BanDang | null): TepSua[] {
  const khac = (t: TepSua, n: Nhap) => JSON.stringify(n.noiDung) !== JSON.stringify(dang?.tep[t] ?? goc(t));
  return DS_TEP_SUA.filter((t) => nhap[t] && khac(t, nhap[t]));
}

async function docWeb(web: Env["WEB"]): Promise<TrangThai["web"]> {
  try {
    // Tên miền không dùng tới: lời gọi đi thẳng sang Worker của web khách.
    const r = await web.fetch("https://web.noi-bo/phien-ban.json");
    return r.ok ? phienBanSchema.parse(await r.json()) : null;
  } catch {
    return null;
  }
}

async function goiBuild(hook: string | undefined, goi: typeof fetch): Promise<KetQuaDuaLen["goi"]> {
  if (!hook) return "chua-dat";
  try {
    return (await goi(hook, { method: "POST" })).ok ? "da-goi" : "loi";
  } catch {
    return "loi";
  }
}

async function luu(req: Request, env: Env, ten: TepSua): Promise<Response> {
  const than = luuSchema.safeParse(await req.json().catch(() => null));
  if (!than.success) return loi(400, "Dữ liệu gửi lên không đúng dạng.");
  const kiem = LUOC_DO[ten].safeParse(than.data.noiDung);
  if (!kiem.success) return tra({ loi: kiem.error.issues.map((i) => ({ o: i.path.join("."), chu: i.message })) }, 422);
  const cheo = kiemCheo(ten, kiem.data, await docNhap(env.DB));
  if (cheo.length) return tra({ loi: cheo }, 422);
  if (!(await ghiNhap(env.DB, ten, kiem.data, than.data.lan)))
    return loi(409, "Mục này vừa được lưu ở máy khác. Tải lại trang để thấy bản mới rồi sửa tiếp.");
  return tra({ noiDung: kiem.data, lan: than.data.lan + 1 });
}

/** Bấm lại khi lần trước gọi build lỗi thì dùng lại đúng bản đó, không đẻ thêm bản trùng. */
async function duaLenWeb(env: Env, goi: typeof fetch): Promise<Response> {
  const [nhap, dang] = [await docNhap(env.DB), await banMoiNhat(env.DB)];
  const sua = daSua(nhap, dang);
  if (!sua.length && !dang) return loi(409, "Chưa có gì để đưa lên.");
  const tep: BanDang["tep"] = Object.fromEntries(DS_TEP_SUA.flatMap((t) => (nhap[t] ? [[t, nhap[t].noiDung]] : [])));
  try {
    kiemNoiDung(tep);
  } catch (e) {
    const chu = e instanceof z.ZodError ? z.prettifyError(e) : e instanceof Error ? e.message : String(e);
    return loi(422, `Nội dung chưa đưa lên được: ${chu}`);
  }
  const thieu = await anhThieu(env.KHO, dangSua(nhap, "mon-sua") as MonSua);
  if (thieu.length) return loi(422, `Kho ảnh thiếu ${thieu.join(", ")}. Mở mục Món và ảnh, bỏ ảnh đó rồi tải lên lại.`);
  const ban = sua.length || !dang ? await themBan(env.DB, tep) : dang;
  await env.KHO.put(KHO_BAN_DANG.tep, JSON.stringify(ban), { httpMetadata: { contentType: "application/json" } });
  return tra({ ban: ban.ban, goi: await goiBuild(env.DEPLOY_HOOK, goi) });
}

export async function xuLyApi(req: Request, env: Env, goi: typeof fetch = fetch): Promise<Response> {
  const viec = `${req.method} ${new URL(req.url).pathname}`;
  const ten = /^(?:GET|PUT) \/api\/tep\/([a-z-]+)$/.exec(viec)?.[1];
  const ma = /^(?:GET|PUT) \/api\/anh\/([0-9a-f]{16})$/.exec(viec)?.[1];
  if (ma) return xuLyAnh(req, env.KHO, ma);
  await taoBang(env.DB);

  if (ten && laTepSua(ten)) {
    if (req.method === "PUT") return luu(req, env, ten);
    const nhap = (await docNhap(env.DB))[ten];
    return tra(nhap ?? { noiDung: goc(ten), lan: 0 });
  }
  if (viec === "GET /api/danh-muc") return tra(danhMuc(await docNhap(env.DB)));
  if (viec === "GET /api/trang-thai") {
    const [nhap, dang, web] = await Promise.all([docNhap(env.DB), banMoiNhat(env.DB), docWeb(env.WEB)]);
    return tra({ daSua: daSua(nhap, dang), dang: dang && { ban: dang.ban, luc: dang.luc }, web });
  }
  if (viec === "POST /api/dua-len-web") return duaLenWeb(env, goi);
  return loi(404, "Không có địa chỉ này.");
}
