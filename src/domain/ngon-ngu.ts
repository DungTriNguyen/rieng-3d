/** Hai ngôn ngữ của web. Tiếng Việt ở địa chỉ gốc, tiếng Anh thêm /en ở đầu (ADR-004). */
export const NGON_NGU = ["vi", "en"] as const;
export type NgonNgu = (typeof NGON_NGU)[number];

export const MAC_DINH: NgonNgu = "vi";

/** Địa chỉ của một trang trong ngôn ngữ đang xem. duong luôn ghi theo bản tiếng Việt, ví dụ /mon. */
export function duongTheo(nn: NgonNgu, duong: string): string {
  if (nn === MAC_DINH || !duong.startsWith("/")) return duong;
  return `/${nn}${duong.replace(/^\/(?=$|[?#])/, "")}`;
}

/** Tách địa chỉ đang mở thành ngôn ngữ và địa chỉ theo bản tiếng Việt. */
export function tachNgonNgu(duong: string): { nn: NgonNgu; duong: string } {
  for (const nn of NGON_NGU) {
    if (nn === MAC_DINH) continue;
    if (duong === `/${nn}`) return { nn, duong: "/" };
    if (duong.startsWith(`/${nn}/`)) return { nn, duong: duong.slice(nn.length + 1) };
  }
  return { nn: MAC_DINH, duong };
}

/** Có chữ cái chỉ tiếng Việt mới dùng. Tên và câu chúc tiếng Việt vẫn xuất hiện trên trang tiếng Anh. */
export const laChuViet = (chu: string): boolean => /[ăâđêôơưĂÂĐÊÔƠƯ\u1ea0-\u1ef9ĩũĨŨ]/.test(chu);
