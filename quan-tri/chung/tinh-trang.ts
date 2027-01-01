import type { KetQuaDuaLen, TrangThai } from "./api";

/** Build của web khách mất khoảng 1 đến 2 phút, quá chừng này là có chuyện. */
const QUA_LAU = 10 * 60_000;

/** Khách đang thấy gì so với những gì chủ shop đã sửa. Trang đầu chỉ hiện một trong các tình trạng này. */
export type TinhTrang =
  | { kieu: "chua-sua" }
  | { kieu: "da-sua"; soMuc: number }
  | { kieu: "dang-dung"; ban: number }
  | { kieu: "chua-toi"; ban: number; vi: "chua-dat" | "loi" | "lau" }
  | { kieu: "khop"; ban: number; luc: string }
  | { kieu: "khong-biet"; ban: number };

export function tinhTrang(t: TrangThai, goi: KetQuaDuaLen["goi"] | null, bayGio: number): TinhTrang {
  if (t.daSua.length) return { kieu: "da-sua", soMuc: t.daSua.length };
  if (!t.dang) return { kieu: "chua-sua" };
  const { ban, luc } = t.dang;
  if (t.web && t.web.ban >= ban) return { kieu: "khop", ban, luc };
  if (goi === "chua-dat" || goi === "loi") return { kieu: "chua-toi", ban, vi: goi };
  if (goi === null && bayGio - Date.parse(luc) > QUA_LAU)
    return t.web ? { kieu: "chua-toi", ban, vi: "lau" } : { kieu: "khong-biet", ban };
  return { kieu: "dang-dung", ban };
}
