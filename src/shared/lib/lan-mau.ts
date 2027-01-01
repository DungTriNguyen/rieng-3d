/** Đổi màu thì màu mới lan ra từ căn nhà. Hình chạy bằng CSS (::view-transition trong globals.css). */

/** Căn nhà ở đầu trang chủ. Căn đó không nằm trên màn hình thì lấy mái nhà của logo ở đầu trang. */
const CAN_NHA = ['[data-can-nha="that"]', '[data-can-nha="logo"]'];
/** Ảnh màu mới thường nằm sẵn trong bộ nhớ đệm hoặc về rất nhanh. Quá mức này thì lan luôn, ảnh tới sau. */
const CHO_ANH_MS = 200;

function tamCanNha(): { x: number; y: number } | null {
  for (const e of CAN_NHA.flatMap((c) => [...document.querySelectorAll(c)])) {
    const k = e.getBoundingClientRect();
    if (k.width && k.bottom > 0 && k.bottom < innerHeight) return { x: k.left + k.width / 2, y: k.bottom };
  }
  return null;
}

/** Ảnh của màu khác đang display: none nên chưa tải. Gọi trước những ảnh đang nằm trên màn hình. */
function taiAnhMau(mau: string): Promise<unknown> {
  const cho = [...document.querySelectorAll(".anh-mau")]
    .filter((e) => {
      const k = e.parentElement!.getBoundingClientRect();
      return k.bottom > 0 && k.top < innerHeight;
    })
    .flatMap((e) => {
      const a = e.querySelector<HTMLImageElement>(mau ? `[data-cho~="${mau}"] img` : "picture img");
      if (!a) return [];
      a.loading = "eager";
      return [a.decode().catch(() => {})];
    });
  return Promise.race([Promise.all(cho), new Promise((xong) => setTimeout(xong, CHO_ANH_MS))]);
}

/**
 * doi: việc đổi màu thật sự. con: lượt này còn hiệu lực không, khách có thể đã bấm màu khác trong lúc chờ.
 * Máy không có hiệu ứng này hoặc khách bật giảm chuyển động thì đổi ngay.
 */
export function lanMau(mau: string, doi: () => void, con: () => boolean): void {
  const tam = tamCanNha();
  if (!document.startViewTransition || !tam || matchMedia("(prefers-reduced-motion: reduce)").matches) return doi();
  void taiAnhMau(mau).then(() => {
    if (!con()) return;
    const goc = document.documentElement.style;
    goc.setProperty("--lan-x", `${tam.x}px`);
    goc.setProperty("--lan-y", `${tam.y}px`);
    goc.setProperty(
      "--lan-xa",
      `${Math.hypot(Math.max(tam.x, innerWidth - tam.x), Math.max(tam.y, innerHeight - tam.y))}px`,
    );
    // Bấm màu khác giữa chừng thì trình duyệt bỏ hình đang chạy và báo lỗi ở ready, màu vẫn đổi đủ.
    document.startViewTransition(() => con() && doi()).ready.catch(() => {});
  });
}
