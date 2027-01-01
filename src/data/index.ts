import { z } from "zod";
import { chinhSachSchema, dienSo, type ChinhSach, type ChinhSachDayDu, type MucDayDu } from "@/domain/bai-viet";
import { cuaHangSchema, type CuaHang } from "@/domain/cua-hang";
import { bacGia, giaNhomSchema, kiemGiaNhom, type GiaNhom } from "@/domain/gia-nhom";
import { dieuKhoanSchema, hoiDapSchema, type DieuKhoan, type HoiDap } from "@/domain/dieu-khoan";
import {
  dipSchema,
  mauNhuaSchema,
  monSchema,
  nguonAnhSchema,
  thongSoAnhSchema,
  type AnhDayDu,
  type AnhMon,
  type Dip,
  type DipDayDu,
  type MauNhua,
  type Mon,
  type MonDayDu,
  type NguonAnh,
} from "@/domain/mon";
import { mauGanNhat } from "@/domain/mau";
import { xepDip } from "@/domain/lich";
import type { NgonNgu } from "@/domain/ngon-ngu";
import chinhSach from "@/content/chinh-sach.json";
import chuDe from "@/content/chu-de.json";
import cuaHang from "@/content/cua-hang.json";
import dieuKhoan from "@/content/dieu-khoan.json";
import giaNhom from "@/content/gia-nhom.json";
import hoiDap from "@/content/hoi-dap.json";
import mauNhua from "@/content/mau-nhua.json";
import mon from "@/content/mon.json";
import nguonAnh from "@/content/nguon-anh.json";
import bangAnh from "@/content/anh.json";
import chinhSachEn from "@/content/en/chinh-sach.json";
import chuDeEn from "@/content/en/chu-de.json";
import hoiDapEn from "@/content/en/hoi-dap.json";
import mauNhuaEn from "@/content/en/mau-nhua.json";
import monEn from "@/content/en/mon.json";
import nguonAnhEn from "@/content/en/nguon-anh.json";
import { ghepBanDich } from "./ban-dich";

/** Dịp có ít hơn chừng này món nhận đặt thì ẩn, để không có trang trống. */
export const MON_TOI_THIEU = 3;

/** Nơi duy nhất đọc dữ liệu. Sau này đổi sang D1 thì viết lại phần ruột, trang không phải sửa. */
export interface Kho {
  dsMon(): Promise<MonDayDu[]>;
  mon(slug: string): Promise<MonDayDu | null>;
  /** Dịp đủ món để hiện, dịp đang nhận và gần ngày đứng trước. */
  dsDip(luc?: number): Promise<DipDayDu[]>;
  dip(slug: string): Promise<DipDayDu | null>;
  monCuaDip(slug: string): Promise<MonDayDu[]>;
  /** mau: các màu của món. Bỏ trống là mọi màu nhựa đang có. */
  anh(a: AnhMon, mau?: MauNhua[]): AnhDayDu;
  /** Mọi màu nhựa, màu đầu là màu của shop. */
  dsMau(): MauNhua[];
  hoiDap(): Promise<HoiDap[]>;
  dieuKhoan(): Promise<DieuKhoan>;
  /** Giá một cái theo số lượng của các món đặt nhóm. */
  giaNhom(): Promise<GiaNhom>;
  /** Link liên hệ và thông tin người bán. */
  cuaHang(): Promise<CuaHang>;
  dsChinhSach(): Promise<ChinhSachDayDu[]>;
  nguonAnh(): Promise<NguonAnh[]>;
}

export type DuLieuTho = Record<
  "mon" | "dip" | "mau" | "anh" | "hoiDap" | "dieuKhoan" | "giaNhom" | "cuaHang" | "chinhSach" | "nguonAnh",
  unknown
>;

/** Điền các con số của dieu-khoan.json vào mọi câu chữ trong một khối dữ liệu. */
function dienHet<T>(x: T, khoan: DieuKhoan, nn: NgonNgu): T {
  if (typeof x === "string") return dienSo(x, khoan, nn) as T;
  if (Array.isArray(x)) return x.map((y: unknown) => dienHet(y, khoan, nn)) as T;
  if (x && typeof x === "object")
    return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, dienHet(y as unknown, khoan, nn)])) as T;
  return x;
}

function kiemTrung(ten: string, ds: string[]): void {
  const trung = ds.filter((x, i) => ds.indexOf(x) !== i);
  if (trung.length) throw new Error(`${ten} bị trùng: ${[...new Set(trung)].join(", ")}`);
}

/** Kiểm toàn bộ dữ liệu rồi ghép lại. Sai chỗ nào thì ném lỗi, build dừng ngay. */
export function taoKho(tho: DuLieuTho, nn: NgonNgu = "vi"): Kho {
  const dsMon: Mon[] = z.array(monSchema).parse(tho.mon);
  const dsDip: Dip[] = z.array(dipSchema).parse(tho.dip);
  const mau = new Map(
    z
      .array(mauNhuaSchema)
      .parse(tho.mau)
      .map((m) => [m.id, m]),
  );
  const anhGoc = z.record(z.string(), thongSoAnhSchema).parse(tho.anh);
  const dsNguonAnh = z.array(nguonAnhSchema).parse(tho.nguonAnh);
  const khoan = dieuKhoanSchema.parse(tho.dieuKhoan);
  const giaTheoSo = giaNhomSchema.parse(tho.giaNhom);
  const shop = cuaHangSchema.parse(tho.cuaHang);
  const hoi = dienHet(z.array(hoiDapSchema).parse(tho.hoiDap), khoan, nn);
  const dsChinhSach: ChinhSach[] = dienHet(z.array(chinhSachSchema).parse(tho.chinhSach), khoan, nn);
  const coSeo = [...dsMon, ...dsDip, ...dsChinhSach];

  kiemTrung(
    "Mã món",
    dsMon.map((m) => m.ma),
  );
  kiemTrung(
    "Địa chỉ món",
    dsMon.flatMap((m) => [m.slug, ...m.slugCu]),
  );
  kiemGiaNhom(giaTheoSo, dsMon);
  kiemTrung(
    "Địa chỉ dịp",
    dsDip.flatMap((d) => [d.slug, ...d.slugCu]),
  );
  kiemTrung(
    "Địa chỉ chính sách",
    dsChinhSach.flatMap((x) => [x.slug, ...x.slugCu]),
  );
  kiemTrung(
    "Tiêu đề SEO",
    coSeo.map((x) => x.seo.tieuDe),
  );
  kiemTrung(
    "Mô tả SEO",
    coSeo.map((x) => x.seo.moTa),
  );

  const dsMau = [...mau.values()];
  const motAnh = ({ ta, loai, viTri }: AnhMon, tep: string, tenMau = "") => {
    const t = anhGoc[tep];
    if (!t) throw new Error(`Thiếu ảnh ${tep}: đặt ảnh gốc vào assets-src/ rồi chạy npm run anh`);
    return { tep, ta: ta.replace("{mau}", tenMau.toLowerCase()), loai, viTri, ...t };
  };
  const anh = (a: AnhMon, cacMau: MauNhua[] = dsMau): AnhDayDu => {
    if (!a.theoMau) return motAnh(a, a.tep);
    const theoMau = cacMau.map((m) => ({
      ...motAnh(a, `${a.tep}-${m.id}`, m.ten),
      mau: m.id,
      cho: dsMau.filter((x) => mauGanNhat(x, cacMau).id === m.id).map((x) => x.id),
    }));
    const cuaShop = mauGanNhat(dsMau[0]!, cacMau);
    return { ...motAnh(a, `${a.tep}-${cuaShop.id}`, cuaShop.ten), theoMau };
  };
  const monDayDu = dsMon.map((m): MonDayDu => {
    for (const d of m.dip) if (!dsDip.some((x) => x.slug === d)) throw new Error(`${m.slug}: không có dịp ${d}`);
    const mauMon = m.mau.map((id) => {
      const x = mau.get(id);
      if (!x) throw new Error(`${m.slug}: không có màu nhựa ${id}`);
      return x;
    });
    return { ...m, mau: mauMon, anh: m.anh.map((a) => anh(a, mauMon)), bac: bacGia(giaTheoSo, m.slug) };
  });
  const timMon = (noi: string, slug: string): MonDayDu => {
    const m = monDayDu.find((x) => x.slug === slug);
    if (!m) throw new Error(`${noi}: không có món ${slug}`);
    return m;
  };
  const mucDayDu = (noi: string, muc: ChinhSach["muc"]): MucDayDu[] =>
    muc.map((x) => ({
      ...x,
      mon: x.mon.map((s) => {
        const m = timMon(noi, s);
        if (x.gia && (m.gia < x.gia[0] || m.gia > x.gia[1]))
          throw new Error(`${noi}: món ${s} giá ${m.gia} không thuộc mục “${x.de}”`);
        return m;
      }),
    }));
  const chinhSachDayDu = dsChinhSach.map((x) => ({ ...x, muc: mucDayDu(x.slug, x.muc) }));
  for (const d of dsDip)
    for (const m of d.monDau)
      if (!dsMon.some((x) => x.slug === m && x.dip.includes(d.slug)))
        throw new Error(`Dịp ${d.slug}: món đứng đầu ${m} không có hoặc không thuộc dịp này`);
  const dipDayDu = dsDip
    .map((d): DipDayDu => ({
      ...d,
      anhBia: anh(d.anhBia),
      soMon: monDayDu.filter((m) => m.dip.includes(d.slug) && m.trangThai === "nhan-dat").length,
    }))
    .filter((d) => d.soMon >= MON_TOI_THIEU);

  return {
    dsMon: async () => monDayDu,
    mon: async (slug) => monDayDu.find((m) => m.slug === slug) ?? null,
    dsDip: async (luc = Date.now()) => xepDip(dipDayDu, luc),
    dip: async (slug) => dipDayDu.find((d) => d.slug === slug) ?? null,
    monCuaDip: async (slug) => {
      const dau = dsDip.find((d) => d.slug === slug)?.monDau ?? [];
      // Món nhận đặt đứng trước món sắp có, rồi tới thứ tự shop chọn, rồi tới thứ tự trong tệp.
      const hang = (m: MonDayDu) =>
        (m.trangThai === "nhan-dat" ? 0 : 100) + (dau.includes(m.slug) ? dau.indexOf(m.slug) : 50);
      return monDayDu.filter((m) => m.dip.includes(slug)).sort((a, b) => hang(a) - hang(b));
    },
    anh,
    dsMau: () => dsMau,
    hoiDap: async () => hoi,
    dieuKhoan: async () => khoan,
    giaNhom: async () => giaTheoSo,
    cuaHang: async () => shop,
    dsChinhSach: async () => chinhSachDayDu,
    nguonAnh: async () => dsNguonAnh,
  };
}

const thoVi = { mon, dip: chuDe, mau: mauNhua, anh: bangAnh, hoiDap, dieuKhoan, giaNhom, cuaHang, chinhSach, nguonAnh };

/** Câu hỏi đáp tìm bản dịch theo chính câu hỏi tiếng Việt, nên sửa câu hỏi thì phải xem lại bản dịch. */
const doc: Record<NgonNgu, () => DuLieuTho> = {
  vi: () => thoVi,
  en: () => ({
    ...thoVi,
    mon: ghepBanDich("món", mon, monEn, "slug"),
    dip: ghepBanDich("dịp", chuDe, chuDeEn, "slug"),
    mau: ghepBanDich("màu nhựa", mauNhua, mauNhuaEn, "id"),
    hoiDap: ghepBanDich("hỏi đáp", hoiDap, hoiDapEn, "hoi"),
    chinhSach: ghepBanDich("chính sách", chinhSach, chinhSachEn, "slug"),
    nguonAnh: ghepBanDich("nguồn ảnh", nguonAnh, nguonAnhEn, "link"),
  }),
};
const daTao: Partial<Record<NgonNgu, Kho>> = {};

export function getKho(nn: NgonNgu): Kho {
  return (daTao[nn] ??= taoKho(doc[nn](), nn));
}
