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
  type AnhTheoMau,
  type Dip,
  type DipDayDu,
  type MauNhua,
  type Mon,
  type MonDayDu,
  type MotAnh,
  type NguonAnh,
} from "@/domain/mon";
import { mauGanNhat } from "@/domain/mau";
import { loiMauHet, mauHetSchema } from "@/domain/mau-het";
import { dsAnhThat, ghepMonSua, monSuaSchema } from "@/domain/mon-sua";
import { xepDip } from "@/domain/lich";
import { NGON_NGU, type NgonNgu } from "@/domain/ngon-ngu";
import { duLieuTho, TEP_GOC, type BoTep, type DuLieuTho } from "./tep";

/** Dịp có ít hơn chừng này món nhận đặt thì ẩn, để không có trang trống. */
export const MON_TOI_THIEU = 3;

/** Nơi duy nhất trang đọc dữ liệu. Bản sửa từ trang quản trị được chép vào content/ trước khi build (ADR-005). */
export interface Kho {
  /** Các món hiện trên web. */
  dsMon(): Promise<MonDayDu[]>;
  /** Mọi món có trang riêng, kể cả món đang ẩn, vì khách có thể đã lưu link. */
  dsTrangMon(): Promise<MonDayDu[]>;
  /** Tìm cả trong món đang ẩn. */
  mon(slug: string): Promise<MonDayDu | null>;
  /** Dịp đủ món để hiện, dịp đang nhận và gần ngày đứng trước. */
  dsDip(luc?: number): Promise<DipDayDu[]>;
  dip(slug: string): Promise<DipDayDu | null>;
  monCuaDip(slug: string): Promise<MonDayDu[]>;
  /** mau: các màu của món, tính cả màu đang hết. Bỏ trống là mọi màu nhựa. */
  anh(a: AnhMon, mau?: MauNhua[]): AnhDayDu;
  /** Các màu nhựa còn hàng. Màu đầu là màu của shop, hết thì màu kế tiếp thế chỗ. */
  dsMau(): MauNhua[];
  /** Các màu nhựa đang hết, để link khách đã gửi từ trước vẫn hiện đúng màu. */
  dsMauHet(): MauNhua[];
  hoiDap(): Promise<HoiDap[]>;
  dieuKhoan(): Promise<DieuKhoan>;
  /** Giá một cái theo số lượng của các món đặt nhóm. */
  giaNhom(): Promise<GiaNhom>;
  /** Link liên hệ và thông tin người bán. */
  cuaHang(): Promise<CuaHang>;
  dsChinhSach(): Promise<ChinhSachDayDu[]>;
  nguonAnh(): Promise<NguonAnh[]>;
}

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
  const sua = monSuaSchema.parse(tho.monSua);
  const dsMon: Mon[] = z
    .array(monSchema)
    .parse(tho.mon)
    .map((m) => (sua[m.slug] ? monSchema.parse(ghepMonSua(m, sua[m.slug], nn)) : m));
  const dsDip: Dip[] = z.array(dipSchema).parse(tho.dip);
  const mau = new Map(
    z
      .array(mauNhuaSchema)
      .parse(tho.mau)
      .map((m) => [m.id, m]),
  );
  const het = mauHetSchema.parse(tho.mauHet);
  const loiHet = loiMauHet(het, [...mau.values()], dsMon);
  if (loiHet) throw new Error(loiHet);
  const conHang = (m: MauNhua) => !het.includes(m.id);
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

  const moiMau = [...mau.values()];
  const dsMau = moiMau.filter(conHang);
  const motAnh = ({ tep, ta, loai }: MotAnh, viTri?: string, tenMau = "") => {
    const t = anhGoc[tep];
    if (!t) throw new Error(`Thiếu ảnh ${tep}: đặt ảnh gốc vào assets-src/ rồi chạy npm run anh`);
    return { tep, ta: ta.replace("{mau}", tenMau.toLowerCase()), loai, viTri, ...t };
  };
  const anh = (a: AnhMon, cacMau: MauNhua[] = moiMau): AnhDayDu => {
    const { theoMau } = a;
    if (!theoMau) return motAnh(a, a.viTri);
    const tepCua = ({ id }: MauNhua) => (theoMau === true ? { ...a, tep: `${a.tep}-${id}` } : theoMau[id]);
    const coAnh = cacMau.filter(tepCua);
    /** Khách chọn màu còn hàng thì món in bằng màu còn hàng gần nhất, màu đã hết thì giữ đúng màu đó. */
    const mauIn = (x: MauNhua) => mauGanNhat(x, conHang(x) ? cacMau.filter(conHang) : cacMau);
    const moiMauChon = moiMau.map((x) => ({ x: x.id, in: mauIn(x).id, anh: mauGanNhat(mauIn(x), coAnh).id }));
    const ds = coAnh.map((m): AnhTheoMau => {
      const cho = moiMauChon.filter((c) => c.anh === m.id);
      return {
        ...motAnh(tepCua(m)!, a.viTri, m.ten),
        mau: m.id,
        tenMau: m.ten,
        cho: cho.map((c) => c.x),
        lech: cho.filter((c) => c.in !== m.id).map((c) => c.x),
      };
    });
    return { ...ds.find((x) => x.cho.includes(dsMau[0]!.id))!, theoMau: ds };
  };
  const monDayDu = dsMon.map((m): MonDayDu => {
    for (const d of m.dip) if (!dsDip.some((x) => x.slug === d)) throw new Error(`${m.slug}: không có dịp ${d}`);
    const mauMon = m.mau.map((id) => {
      const x = mau.get(id);
      if (!x) throw new Error(`${m.slug}: không có màu nhựa ${id}`);
      return x;
    });
    return {
      ...m,
      mau: mauMon.filter(conHang),
      mauHet: mauMon.filter((x) => !conHang(x)),
      anh: m.anh.map((a) => anh(a, mauMon)),
      bac: bacGia(giaTheoSo, m.slug),
    };
  });
  const hien = monDayDu.filter((m) => m.trangThai !== "an");
  if (!hien.some((m) => m.datNhom && m.trangThai === "nhan-dat"))
    throw new Error("Trang đặt nhóm cần ít nhất một món đang nhận đặt có datNhom");
  const timMon = (noi: string, slug: string): MonDayDu => {
    const m = monDayDu.find((x) => x.slug === slug);
    if (!m) throw new Error(`${noi}: không có món ${slug}`);
    return m;
  };
  const mucDayDu = (noi: string, muc: ChinhSach["muc"]): MucDayDu[] =>
    muc.map((x) => ({
      ...x,
      mon: x.mon
        .map((s) => timMon(noi, s))
        .filter((m) => hien.includes(m))
        .map((m) => {
          if (x.gia && (m.gia < x.gia[0] || m.gia > x.gia[1]))
            throw new Error(`${noi}: món ${m.slug} giá ${m.gia} không thuộc mục “${x.de}”`);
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
    dsMon: async () => hien,
    dsTrangMon: async () => monDayDu,
    mon: async (slug) => monDayDu.find((m) => m.slug === slug) ?? null,
    dsDip: async (luc = Date.now()) => xepDip(dipDayDu, luc),
    dip: async (slug) => dipDayDu.find((d) => d.slug === slug) ?? null,
    monCuaDip: async (slug) => {
      const dau = dsDip.find((d) => d.slug === slug)?.monDau ?? [];
      // Món nhận đặt đứng trước món sắp có, rồi tới thứ tự shop chọn, rồi tới thứ tự trong tệp.
      const hang = (m: MonDayDu) =>
        (m.trangThai === "nhan-dat" ? 0 : 100) + (dau.includes(m.slug) ? dau.indexOf(m.slug) : 50);
      return hien.filter((m) => m.dip.includes(slug)).sort((a, b) => hang(a) - hang(b));
    },
    anh,
    dsMau: () => dsMau,
    dsMauHet: () => moiMau.filter((m) => !conHang(m)),
    hoiDap: async () => hoi,
    dieuKhoan: async () => khoan,
    giaNhom: async () => giaTheoSo,
    cuaHang: async () => shop,
    dsChinhSach: async () => chinhSachDayDu,
    nguonAnh: async () => dsNguonAnh,
  };
}

const daTao: Partial<Record<NgonNgu, Kho>> = {};

export function getKho(nn: NgonNgu): Kho {
  return (daTao[nn] ??= taoKho(duLieuTho(TEP_GOC, nn), nn));
}

/**
 * Thay vài tệp rồi kiểm lại cả bộ ở cả hai ngôn ngữ, đúng như lúc build. Sai thì ném lỗi.
 * Ảnh tải lên từ trang quản trị chưa có thông số, tới lúc build mới cắt, nên ở đây điền số tạm.
 */
export function kiemNoiDung(thay: Partial<BoTep>): void {
  const t = { ...TEP_GOC, ...thay };
  const tam = { ma: "tam", rong: 1, cao: 1, co: [1], nen: "#ffffff" };
  const anhMoi = dsAnhThat(monSuaSchema.parse(t["mon-sua"])).map(({ tep }) => [tep, tam]);
  const anh = { ...TEP_GOC.anh, ...Object.fromEntries(anhMoi) };
  for (const nn of NGON_NGU) taoKho(duLieuTho({ ...t, anh }, nn), nn);
}
