import type { NgonNgu } from "./ngon-ngu";

/** Viết số và đọc số người gõ. Không dùng Zod ở đây, vì tệp này chạy cả trên trình duyệt. */

/** 0.5 viết là 0,5 trong tiếng Việt. */
export const soThapPhan = (x: number, nn: NgonNgu): string => (nn === "vi" ? String(x).replace(".", ",") : String(x));

/** Trống là null. Không hiểu thì trả lại nguyên chữ, để bộ kiểm báo đúng ô đó chứ không lặng lẽ thành ô trống. */
export function docSoGo(chu: string): number | string | null {
  const x = chu.trim();
  if (!x) return null;
  return /^\d+([.,]\d+)?$/.test(x) ? Number(x.replace(",", ".")) : x;
}

/** Giá tiền: "45.000", "45 000đ" và "45k" đều là 45000. */
export function docTien(chu: string): number | string | null {
  const x = chu.toLowerCase().replace(/\s|đ/g, "");
  if (!x) return null;
  if (/^\d+([.,]\d+)?k$/.test(x)) return Math.round(Number(x.slice(0, -1).replace(",", ".")) * 1000);
  return /^(\d+|\d{1,3}([.,]\d{3})+)$/.test(x) ? Number(x.replace(/[.,]/g, "")) : chu.trim();
}
