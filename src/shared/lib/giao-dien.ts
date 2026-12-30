/** Giao diện sáng hay tối, nhớ trên máy khách. Chưa chọn thì dùng bản sáng, là bảng màu chính của thương hiệu. */
export type GiaoDien = "toi" | "sang";

const KHOA = "p6-giao-dien";

/** Chạy trong <head> trước khi trang hiện ra, để người chọn giao diện tối không thấy nháy màu sáng. */
export const MA_DAT_GIAO_DIEN = `try{if(localStorage.getItem("${KHOA}")==="toi")document.documentElement.dataset.giaoDien="toi"}catch{}`;

export const docGiaoDien = (): GiaoDien => (document.documentElement.dataset.giaoDien === "toi" ? "toi" : "sang");

function hienGiaoDien(gd: GiaoDien) {
  if (gd === "toi") document.documentElement.dataset.giaoDien = "toi";
  else delete document.documentElement.dataset.giaoDien;
}

export function datGiaoDien(gd: GiaoDien) {
  hienGiaoDien(gd);
  try {
    localStorage.setItem(KHOA, gd);
  } catch {
    // Trình duyệt chặn lưu thì vẫn đổi được cho lần xem này.
  }
}

/** Báo khi giao diện đổi, kể cả khi khách đổi ở một thẻ khác của trình duyệt. */
export function theoDoiGiaoDien(bao: () => void) {
  const nhin = new MutationObserver(bao);
  nhin.observe(document.documentElement, { attributeFilter: ["data-giao-dien"] });
  const theKhac = (e: StorageEvent) => e.key === KHOA && hienGiaoDien(e.newValue === "toi" ? "toi" : "sang");
  addEventListener("storage", theKhac);
  return () => {
    nhin.disconnect();
    removeEventListener("storage", theKhac);
  };
}
