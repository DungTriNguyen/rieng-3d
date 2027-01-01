import type { MonDayDu } from "@/domain/mon";

/** Phần của món mà khung chọn ở trình duyệt cần. Lời tả dài thì để máy chủ vẽ sẵn, không gửi hai lần. */
export type MonGon = Pick<
  MonDayDu,
  "slug" | "ma" | "ten" | "gia" | "bac" | "giaTu" | "kieu" | "mau" | "mauHet" | "khac" | "trangThai" | "datNhom"
>;

export function gonMon(m: MonDayDu): MonGon {
  const { slug, ma, ten, gia, bac, giaTu, kieu, mau, mauHet, khac, trangThai, datNhom } = m;
  return { slug, ma, ten, gia, bac, giaTu, kieu, mau, mauHet, khac, trangThai, datNhom };
}
