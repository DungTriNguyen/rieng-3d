import { chuanHoa, DAI_TOI_DA } from "./chu-khac";
import { donGia, ghiGia, kepSoLuong, type LuaChon, type MonTinhTien } from "./gia";
import { linkXem } from "./lien-ket";
import { maDoiChieu } from "./ma-doi-chieu";
import { duongTheo, type NgonNgu } from "./ngon-ngu";
import { TEN_KIEU } from "./tin-nhan";

/** Món khách đã lưu. Nằm trong máy khách, web không gửi lên máy chủ. */
export type MucLuu = { slug: string; chon: LuaChon };

export const LUU_TOI_DA = 12;

type MonGon = MonTinhTien & {
  slug: string;
  ma: string;
  ten: string;
  giaTu: boolean;
  mau: { id: string; ten: string }[];
};

const khoa = ({ slug, chon }: MucLuu) => [slug, chuanHoa(chon.chu), chon.kieu, chon.mau].join("\u0001");

/** Cùng món, cùng chữ, kiểu, màu thì sửa số lượng chứ không thêm dòng. Đã đủ chỗ thì giữ nguyên danh sách. */
export function themMuc(ds: readonly MucLuu[], moi: MucLuu): readonly MucLuu[] {
  const i = ds.findIndex((m) => khoa(m) === khoa(moi));
  if (i >= 0) return ds.map((m, j) => (j === i ? moi : m));
  return ds.length < LUU_TOI_DA ? [...ds, moi] : ds;
}

export const boMuc = (ds: readonly MucLuu[], bo: MucLuu): MucLuu[] => ds.filter((m) => khoa(m) !== khoa(bo));

export const daLuu = (ds: readonly MucLuu[], m: MucLuu): boolean =>
  ds.some((x) => khoa(x) === khoa(m) && x.chon.soLuong === m.chon.soLuong);

/** Đọc danh sách từ máy khách. Dữ liệu cũ, sai hoặc món đã bỏ thì lược ra, không làm hỏng trang. */
export function docDanhSach(tho: string | null): MucLuu[] {
  let ds: unknown;
  try {
    ds = JSON.parse(tho ?? "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(ds)) return [];
  return ds
    .flatMap((m: { slug?: unknown; chon?: Partial<LuaChon> } | null): MucLuu[] => {
      const c = m?.chon;
      if (typeof m?.slug !== "string" || !c || typeof c.kieu !== "string" || typeof c.mau !== "string") return [];
      const chu = typeof c.chu === "string" ? c.chu.slice(0, DAI_TOI_DA) : "";
      return [{ slug: m.slug, chon: { chu, kieu: c.kieu, mau: c.mau, soLuong: kepSoLuong(Number(c.soLuong)) } }];
    })
    .slice(0, LUU_TOI_DA);
}

/** Ghép với món đang bán. Món, kiểu hoặc màu không còn nữa thì bỏ dòng đó. */
export function ghepMon<M extends MonGon>(
  ds: readonly MucLuu[],
  mon: readonly M[],
): (MucLuu & { mon: M; mau: string })[] {
  return ds.flatMap((m) => {
    const x = mon.find((y) => y.slug === m.slug);
    const mau = x?.mau.find((y) => y.id === m.chon.mau);
    if (!x || !mau || !x.kieu.some((k) => k.id === m.chon.kieu)) return [];
    return [{ ...m, mon: x, mau: mau.ten }];
  });
}

type DongTien = { mon: MonTinhTien & { slug: string }; chon: LuaChon };

/** Mốc giá tính theo số cái của cùng một món trong cả đơn, mỗi cái một tên cũng vậy. Nên cộng các dòng lại rồi mới lấy giá. */
export function tienTungDong(ds: readonly DongTien[]): number[] {
  const so = new Map<string, number>();
  for (const { mon, chon } of ds) so.set(mon.slug, (so.get(mon.slug) ?? 0) + kepSoLuong(chon.soLuong));
  return ds.map(({ mon, chon }) => donGia(mon, chon.kieu, so.get(mon.slug)) * kepSoLuong(chon.soLuong));
}

export const tongTien = (ds: readonly DongTien[]): number => tienTungDong(ds).reduce((t, x) => t + x, 0);

const CAU = {
  vi: {
    mo: (n: number) => `Chào shop, mình muốn đặt ${n} món:`,
    dong: (chu: string, kieu: string, mau: string, so: number) =>
      `Chữ: ${chu || "mình gửi sau"}. ${kieu}, ${mau.toLowerCase()}, số lượng ${so}`,
    ma: "Mã",
    tong: (gia: string) => `Tạm tính: ${gia}, chưa gồm phí giao.`,
    duyet: "Nhờ shop gửi hình duyệt trước khi in.",
  },
  en: {
    mo: (n: number) => `Hi, I would like to order ${n} item${n === 1 ? "" : "s"}:`,
    dong: (chu: string, kieu: string, mau: string, so: number) =>
      `Text: ${chu || "I will send it later"}. ${kieu}, ${mau.toLowerCase()}, quantity ${so}`,
    ma: "Code",
    tong: (gia: string) => `Estimate: ${gia}, delivery not included.`,
    duyet: "Please send me an approval image before printing.",
  },
} satisfies Record<NgonNgu, object>;

export function soanTinDanhSach(
  ds: readonly { mon: MonGon; chon: LuaChon; mau: string }[],
  goc: string,
  nn: NgonNgu,
): string {
  const c = CAU[nn];
  const giaTu = ds.some((m) => m.mon.giaTu);
  return [
    c.mo(ds.length),
    ...ds.flatMap(({ mon, chon, mau }, i) => [
      "",
      `${i + 1}. ${mon.ten} (${mon.ma})`,
      c.dong(chuanHoa(chon.chu), TEN_KIEU[nn][chon.kieu], mau, chon.soLuong),
      `${c.ma} ${maDoiChieu(mon.ma, chon)}: ${goc}${duongTheo(nn, linkXem(mon.slug, chon))}`,
    ]),
    "",
    c.tong(ghiGia(tongTien(ds), giaTu, nn)),
    c.duyet,
  ].join("\n");
}
