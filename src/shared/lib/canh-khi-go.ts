/** Bàn phím điện thoại mất chừng này để mở xong, mở xong mới đo được chỗ còn trống. */
const DOI_BAN_PHIM = 350;

/**
 * Bàn phím che nửa màn hình nên gõ tên mà không thấy hình đổi. Hàm này kéo trang cho mép trên của hình
 * nằm ngay dưới thanh đầu trang. Chỗ trống không đủ cho cả hai thì ưu tiên ô đang gõ.
 */
export function canhKhiGo(o: HTMLElement, hinh: Element | null | undefined): void {
  if (!hinh || !matchMedia("(pointer: coarse)").matches) return;
  setTimeout(() => {
    if (document.activeElement !== o) return;
    const cao = visualViewport?.height ?? innerHeight;
    const lech = visualViewport?.offsetTop ?? 0;
    const dau = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const tren = hinh.getBoundingClientRect().top - lech - dau;
    const duoi = o.getBoundingClientRect().bottom - lech + 12 - cao;
    const emDiu = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollBy({ top: Math.max(tren, duoi), behavior: emDiu ? "smooth" : "auto" });
  }, DOI_BAN_PHIM);
}
