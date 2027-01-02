/** Trang nào được cho lên Google. Sitemap và thẻ robots cùng dùng một luật này. */
import type { TrangThaiMon } from "./mon";

type MonGon = { slug: string; demo: boolean; dip: string[]; trangThai: TrangThaiMon };

export const DU_MON = 3;

export const monLenGoogle = (m: Pick<MonGon, "demo" | "trangThai">): boolean => !m.demo && m.trangThai !== "an";

/** Dịp cần đủ món thật đang nhận đặt, không tính món mẫu. */
export function dipLenGoogle(slug: string, mon: readonly MonGon[]): boolean {
  return mon.filter((m) => !m.demo && m.trangThai === "nhan-dat" && m.dip.includes(slug)).length >= DU_MON;
}

/** Trang chủ và trang tất cả món: có ít nhất một món thật. */
export const trangChungLenGoogle = (mon: readonly Pick<MonGon, "demo" | "trangThai">[]): boolean =>
  mon.some(monLenGoogle);

/** Cách đặt, hỏi đáp, chính sách có nêu con số cam kết, nên còn phải chờ chủ shop chốt điều khoản. */
export const trangCamKetLenGoogle = (
  mon: readonly Pick<MonGon, "demo" | "trangThai">[],
  khoan: { demo: boolean },
): boolean => trangChungLenGoogle(mon) && !khoan.demo;
