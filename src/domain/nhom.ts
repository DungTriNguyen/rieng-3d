import { chuanHoa } from "./chu-khac";
import { dinhDangTien } from "./gia";
import type { NgonNgu } from "./ngon-ngu";

/** Danh sách tên của một nhóm. Chỉ xử lý trên máy khách, không lên máy chủ, không vào link. */
export const NHOM_TOI_DA = 200;

/** "1." "2)" "3:" "4-" đầu dòng. Số đứng một mình, "7.5" hay "10A" là tên, không phải số thứ tự. */
const SO_THU_TU = /^\d{1,3}\s*(?:[.):](?!\d)|[-–](?=\s))\s*(?=\S)/;
const DAU_DONG = /^[-–•*+]\s+/;

/** Dòng nào cũng mở đầu bằng 1, 2, 3 liên tiếp thì đó là số thứ tự dù không có dấu chấm. */
function boSoTran(dong: string[]): string[] {
  const so = dong.map((d) => /^(\d{1,3})\s+\S/.exec(d)?.[1]);
  const lienTiep = dong.length > 1 && so.every((s, i) => s !== undefined && Number(s) === Number(so[0]) + i);
  return lienTiep ? dong.map((d) => d.replace(/^\d{1,3}\s+/, "")) : dong;
}

/**
 * Tách tên dán từ Zalo, Excel: mỗi dòng một tên, hoặc cách nhau bằng dấu phẩy. Bỏ số thứ tự và khoảng trắng thừa.
 * Không bao giờ cắt ngắn tên. du: số tên vượt mức một lần.
 */
export function tachDanhSach(tho: string): { ten: string[]; du: number } {
  const dong = tho
    .split(/[\n\r,;]+/)
    .map(chuanHoa)
    .filter(Boolean);
  const ten = boSoTran(dong)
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

const CAU = {
  vi: {
    mo: (mon: string, n: number) => `Chào shop, mình muốn đặt ${mon} cho nhóm, ${n} cái:`,
    mau: "Màu chung",
    gia: (gia: string) => `Tính theo giá lẻ là ${gia}, chưa gồm phí giao. Nhờ shop báo giá cho cả nhóm.`,
    duyet: "Nhờ shop gửi hình duyệt trước khi in.",
  },
  en: {
    mo: (mon: string, n: number) => `Hi, I would like to order the ${mon} for a group, ${n} pieces:`,
    mau: "Colour for all",
    gia: (gia: string) => `At the single-item price that is ${gia}, delivery not included. Please quote for the group.`,
    duyet: "Please send me an approval image before printing.",
  },
} satisfies Record<NgonNgu, object>;

export function soanTinNhom(
  mon: { ten: string; ma: string; gia: number },
  ds: readonly string[],
  tenMau: string,
  nn: NgonNgu,
): string {
  const c = CAU[nn];
  return [
    c.mo(`${mon.ten} (${mon.ma})`, ds.length),
    ...ds.map((t, i) => `${i + 1}. ${t}`),
    "",
    `${c.mau}: ${tenMau}`,
    c.gia(dinhDangTien(mon.gia * ds.length, nn)),
    c.duyet,
  ].join("\n");
}
