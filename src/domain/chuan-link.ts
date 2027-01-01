import type { Kenh } from "./kenh";

export const GOC_LINK: Record<Kenh, string> = {
  zalo: "https://zalo.me/",
  messenger: "https://m.me/",
  instagram: "https://www.instagram.com/",
  telegram: "https://t.me/",
};

/**
 * Chủ shop gõ số điện thoại hoặc tên tài khoản cũng được, tự đổi thành link. Không đoán được thì giữ nguyên
 * để bộ kiểm báo lỗi, không tự sửa bừa.
 */
export function chuanLink(k: Kenh, go: string): string | null {
  const x = go.trim();
  if (!x) return null;
  const so = x.replace(/[\s.\-()]/g, "").replace(/^(\+?84)(?=\d{9}$)/, "0");
  if (k === "zalo" && /^0\d{9}$/.test(so)) return GOC_LINK.zalo + so;
  if (/^https?:\/\//i.test(x)) return x.replace(/^http:/i, "https:");
  if (/^[\w-]+(\.[\w-]+)+\/\S+$/.test(x)) return `https://${x}`;
  const ten = x.replace(/^@/, "");
  return k !== "zalo" && /^[\w.]{3,}$/.test(ten) ? GOC_LINK[k] + ten : x;
}
