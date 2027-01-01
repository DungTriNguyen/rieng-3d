import { chuanHoa } from "./chu-khac";
import { bacDat, dinhDangTien, donGia, type MonTinhTien } from "./gia";
import { ngayDu } from "./lich";
import { maTu } from "./ma-doi-chieu";
import type { KieuKhac } from "./mon";
import type { NgonNgu } from "./ngon-ngu";
import { TEN_KIEU } from "./tin-nhan";

/** Danh sách tên của một nhóm. Chỉ xử lý trên máy khách, không lên máy chủ, không vào link. */
export const NHOM_TOI_DA = 200;

/** "1." "2)" "3:" "4-" đầu dòng. Số đứng một mình, "7.5" hay "10A" là tên, không phải số thứ tự. */
const SO_THU_TU = /^\d{1,3}\s*(?:[.):](?!\d)|[-–](?=\s))\s*(?=\S)/;
const DAU_DONG = /^[-–•*+]\s+/;

/** Tên cột của bảng Excel, chỉ xét ở dòng đầu. Cột "TT", "No" phải có số ở dòng dưới, vì đứng riêng có thể là tên. */
const COT_SO = /^(stt|số tt|số thứ tự|tt|no\.?|#)(\s|$)/i;
const COT_TEN = /^(họ và tên|họ tên|họ|tên|full name|name|names)$/i;

function boTieuDe(dong: string[]): string[] {
  const [dau, sau] = dong;
  if (dau === undefined || sau === undefined) return dong;
  if (COT_TEN.test(dau)) return dong.slice(1);
  // Bảng đã có cột số thứ tự thì số đầu dòng nào cũng bỏ, kể cả khi bảng bị lọc nên số không liên tiếp.
  if (COT_SO.test(dau) && /^\d/.test(sau)) return dong.slice(1).map((d) => d.replace(/^\d{1,3}\s+(?=\S)/, ""));
  return dong;
}

/** Các dòng mở đầu bằng 1, 2, 3 liên tiếp cho tới hết thì đó là số thứ tự dù không có dấu chấm. Dòng ở trên thì giữ. */
function boSoTran(dong: string[]): string[] {
  const so = dong.map((d) => /^(\d{1,3})\s+\S/.exec(d)?.[1]);
  const dau = so.findIndex((s) => s !== undefined);
  const co = so.slice(dau);
  const lienTiep = dau >= 0 && co.length > 1 && co.every((s, i) => s !== undefined && Number(s) === Number(co[0]) + i);
  return lienTiep ? dong.map((d, i) => (i < dau ? d : d.replace(/^\d{1,3}\s+/, ""))) : dong;
}

/**
 * Tách tên dán từ Zalo, Excel: mỗi dòng một tên, hoặc cách nhau bằng dấu phẩy. Bỏ dòng tiêu đề, số thứ tự và khoảng trắng thừa.
 * Không bao giờ cắt ngắn tên. du: số tên vượt mức một lần.
 */
export function tachDanhSach(tho: string): { ten: string[]; du: number } {
  const dong = tho
    .split(/[\n\r,;]+/)
    .map(chuanHoa)
    .filter(Boolean);
  const ten = boSoTran(boTieuDe(dong))
    .map((d) => chuanHoa(d.replace(DAU_DONG, "").replace(SO_THU_TU, "")))
    .filter(Boolean);
  return { ten: ten.slice(0, NHOM_TOI_DA), du: Math.max(0, ten.length - NHOM_TOI_DA) };
}

/** Tên xuất hiện từ hai lần, không phân biệt chữ hoa chữ thường. Có thể là hai bạn trùng tên nên chỉ hỏi, không xóa. */
export function tenTrung(ds: readonly string[]): { ten: string; so: number }[] {
  const dem = new Map<string, { ten: string; so: number }>();
  for (const ten of ds) {
    const khoa = ten.toLocaleLowerCase("vi");
    const cu = dem.get(khoa);
    if (cu) cu.so++;
    else dem.set(khoa, { ten, so: 1 });
  }
  return [...dem.values()].filter((x) => x.so > 1);
}

/**
 * Khóa của từng dòng để nhớ màu riêng: chính cái tên, kèm số lần đã gặp vì nhóm có thể có hai bạn trùng tên.
 * Không dùng số dòng, vì thêm một tên ở trên là màu của mọi người ở dưới bị lệch.
 */
export function khoaTen(ds: readonly string[]): string[] {
  const dem = new Map<string, number>();
  return ds.map((ten) => {
    const lan = (dem.get(ten) ?? 0) + 1;
    dem.set(ten, lan);
    return `${ten}#${lan}`;
  });
}

const CAU = {
  vi: {
    mo: (mon: string, n: number) => `Chào shop, mình muốn đặt ${mon} cho nhóm, ${n} cái:`,
    kieu: "Kiểu",
    mauChung: "Màu chung",
    mauRieng: "Số cái theo màu",
    ngay: "Cần trước ngày",
    gia: (gia: string, tu?: number) =>
      tu
        ? `Tính theo giá từ ${tu} cái là ${gia}, chưa gồm phí giao. Nhờ shop chốt lại giá.`
        : `Tính theo giá lẻ là ${gia}, chưa gồm phí giao. Nhờ shop báo giá cho cả nhóm.`,
    ma: "Mã đối chiếu",
    duyet: "Nhờ shop gửi hình duyệt trước khi in.",
  },
  en: {
    mo: (mon: string, n: number) => `Hi, I would like to order the ${mon} for a group, ${n} pieces:`,
    kieu: "Style",
    mauChung: "Colour for all",
    mauRieng: "Pieces per colour",
    ngay: "Needed by",
    gia: (gia: string, tu?: number) =>
      tu
        ? `At the price for ${tu} or more that is ${gia}, delivery not included. Please confirm the price.`
        : `At the single-item price that is ${gia}, delivery not included. Please quote for the group.`,
    ma: "Reference code",
    duyet: "Please send me an approval image before printing.",
  },
} satisfies Record<NgonNgu, object>;

export type DonNhom = {
  mon: MonTinhTien & { ten: string; ma: string };
  kieu: KieuKhac;
  /** mau là mã màu nhựa. */
  nguoi: readonly { ten: string; mau: string }[];
  /** yyyy-mm-dd, bỏ trống được. */
  ngay: string;
};

/** tu: mốc số lượng đang áp giá, không có là còn tính theo giá lẻ. */
export const tongNhom = (d: DonNhom): { tien: number; tu?: number } => ({
  tien: donGia(d.mon, d.kieu, d.nguoi.length) * d.nguoi.length,
  tu: bacDat(d.mon, d.nguoi.length)?.tu,
});

/** Đổi một tên hay một màu là mã đổi, để hai bên biết đang nói về cùng một danh sách. */
export const maNhom = (d: DonNhom): string => maTu([d.mon.ma, d.kieu, ...d.nguoi.flatMap((n) => [n.ten, n.mau])]);

/** Mỗi màu bao nhiêu cái, theo thứ tự bảng màu. */
export const demMau = <M extends { id: string }>(d: DonNhom, dsMau: readonly M[]): { mau: M; so: number }[] =>
  dsMau.map((mau) => ({ mau, so: d.nguoi.filter((n) => n.mau === mau.id).length })).filter((x) => x.so > 0);

export function soanTinNhom(d: DonNhom, dsMau: readonly { id: string; ten: string }[], nn: NgonNgu): string {
  const c = CAU[nn];
  const dem = demMau(d, dsMau);
  const mot = dem.length === 1;
  const tong = tongNhom(d);
  const tenMau = (id: string) => dsMau.find((m) => m.id === id)?.ten ?? id;
  return [
    c.mo(`${d.mon.ten} (${d.mon.ma})`, d.nguoi.length),
    ...d.nguoi.map((n, i) => `${i + 1}. ${n.ten}${mot ? "" : `, ${tenMau(n.mau).toLowerCase()}`}`),
    "",
    mot ? `${c.mauChung}: ${dem[0]!.mau.ten}` : `${c.mauRieng}: ${dem.map((x) => `${x.mau.ten} ${x.so}`).join(", ")}`,
    ...(d.mon.kieu.length > 1 ? [`${c.kieu}: ${TEN_KIEU[nn][d.kieu]}`] : []),
    ...(/^\d{4}-\d{2}-\d{2}$/.test(d.ngay) ? [`${c.ngay}: ${ngayDu(d.ngay, nn)}`] : []),
    c.gia(dinhDangTien(tong.tien, nn), tong.tu),
    `${c.ma}: ${maNhom(d)}`,
    c.duyet,
  ].join("\n");
}
