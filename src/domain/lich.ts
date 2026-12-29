import type { NgonNgu } from "./ngon-ngu";

/** Ngày tính theo giờ Việt Nam. Việt Nam không đổi giờ mùa nên cộng thẳng 7 tiếng. */
const MOT_NGAY = 86_400_000;

const soNgay = (iso: string) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / MOT_NGAY);
const homNay = (luc: number) => Math.floor((luc + 7 * 3_600_000) / MOT_NGAY);

export function conBaoNhieuNgay(iso: string, luc: number): number {
  return soNgay(iso) - homNay(luc);
}

const THANG_ANH = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** 2027-03-08 thành 8/3, tiếng Anh là 8 March vì 8/3 dễ đọc nhầm thành tháng 8. */
export function ngayGon(iso: string, nn: NgonNgu): string {
  const [, thang, ngay] = iso.split("-");
  return nn === "en" ? `${Number(ngay)} ${THANG_ANH[Number(thang) - 1]}` : `${Number(ngay)}/${Number(thang)}`;
}

/** 2027-03-08 thành 8/3/2027 */
export const ngayDu = (iso: string, nn: NgonNgu): string =>
  `${ngayGon(iso, nn)}${nn === "en" ? " " : "/"}${iso.slice(0, 4)}`;

export type LichDip = { ngayLe?: string; moTu?: string; hanDat?: string };
export type TrangThaiDip = "quanh-nam" | "chua-mo" | "dang-nhan" | "het-han" | "da-qua";

export function trangThaiDip(d: LichDip, luc: number): TrangThaiDip {
  if (!d.ngayLe || !d.moTu || !d.hanDat) return "quanh-nam";
  if (conBaoNhieuNgay(d.ngayLe, luc) < 0) return "da-qua";
  if (conBaoNhieuNgay(d.hanDat, luc) < 0) return "het-han";
  return conBaoNhieuNgay(d.moTu, luc) > 0 ? "chua-mo" : "dang-nhan";
}

type CauLich = {
  chuaMo: (tu: string) => string;
  dangNhan: (con: number, han: string) => string;
  hetHan: (con: number) => string;
  daQua: string;
};
const CAU: Record<NgonNgu, CauLich> = {
  vi: {
    chuaMo: (tu) => `Nhận đặt từ ${tu}`,
    dangNhan: (con, han) => `Còn ${con} ngày, nhắn trước ${han}`,
    hetHan: (con) => (con === 0 ? "Hôm nay, đã hết hạn đặt" : `Còn ${con} ngày, đã hết hạn đặt`),
    daQua: "Đã qua, hẹn năm sau",
  },
  en: {
    chuaMo: (tu) => `Orders open ${tu}`,
    dangNhan: (con, han) => `${con} day${con === 1 ? "" : "s"} left, message us before ${han}`,
    hetHan: (con) =>
      con === 0 ? "Today, orders are closed" : `${con} day${con === 1 ? "" : "s"} left, orders are closed`,
    daQua: "Over for this year",
  },
};

/** Câu ngắn hiện cạnh tên dịp. */
export function cauLich(d: LichDip, luc: number, nn: NgonNgu): string | null {
  const tt = trangThaiDip(d, luc);
  if (tt === "quanh-nam") return null;
  const con = conBaoNhieuNgay(d.ngayLe!, luc);
  switch (tt) {
    case "chua-mo":
      return CAU[nn].chuaMo(ngayGon(d.moTu!, nn));
    case "dang-nhan":
      return CAU[nn].dangNhan(con, ngayGon(d.hanDat!, nn));
    case "het-han":
      return CAU[nn].hetHan(con);
    case "da-qua":
      return CAU[nn].daQua;
  }
}

/** Dịp đang nhận đứng trước, gần ngày đứng trước. Dịp quanh năm ở giữa, dịp đã qua ở cuối. */
export function xepDip<T extends LichDip & { thuTu: number }>(ds: readonly T[], luc: number): T[] {
  const hang: Record<TrangThaiDip, number> = {
    "dang-nhan": 0,
    "quanh-nam": 1,
    "chua-mo": 2,
    "het-han": 3,
    "da-qua": 4,
  };
  return [...ds].sort((a, b) => {
    const theoTrangThai = hang[trangThaiDip(a, luc)] - hang[trangThaiDip(b, luc)];
    if (theoTrangThai) return theoTrangThai;
    if (a.ngayLe && b.ngayLe) return a.ngayLe < b.ngayLe ? -1 : 1;
    return a.thuTu - b.thuTu;
  });
}
