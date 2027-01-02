import { canVien } from "@/domain/mau";
import type { MauNhua } from "@/domain/mon";
import { mauTrinhDuyet } from "@/shared/config/brand";

export const KHOA_MAU = "p6-mau";

/**
 * CSS đổi màu cả web theo <html data-mau>, sinh từ mau-nhua.json nên thêm màu không phải sửa code.
 * Chưa chọn gì thì không có data-mau, web dùng màu đầu danh sách, là màu của shop.
 * Ảnh theo màu nằm sẵn trong HTML, ảnh nào display: none mà loading="lazy" thì trình duyệt không tải.
 * het: màu đang hết nhựa, chỉ dùng cho link khách đã gửi từ trước.
 * data-mau-truoc giữ ảnh cũ ở dưới cho tới khi ảnh màu mới tải xong, để khung ảnh không trống.
 */
export function cssMau(ds: MauNhua[], het: MauNhua[]): string {
  const vien = (hex: string, nen: string, than: string) => (canVien(hex, nen) ? than : "transparent");
  const { sang, toi } = mauTrinhDuyet;
  return [
    ".anh-mau>picture,.nhan-mau>[data-cho]{display:none}",
    ...[...ds, ...het].flatMap((m, i) => {
      const chon = `[data-mau="${m.id}"]`;
      const nay = i === 0 ? [":root:not([data-mau])", chon] : [chon];
      const truoc = i === 0 ? [`[data-mau-truoc=""]`, `[data-mau-truoc="${m.id}"]`] : [`[data-mau-truoc="${m.id}"]`];
      const anh = (goc: string[], duoi = "") => goc.map((g) => `${g} .anh-mau>[data-cho~="${m.id}"]${duoi}`).join();
      const vSang = vien(m.hex, sang, "var(--chu)");
      return [
        `${nay.join()}{--mau:${m.hex};--tren-mau:${m.hexChu};--vien-mau:${vSang}}`,
        `${nay.map((g) => `${g}[data-giao-dien="toi"]`).join()}{--vien-mau:${vien(m.hex, toi, "var(--chu)")}}`,
        `${nay.map((g) => `${g} .luon-sang`).join()}{--vien-mau:${vSang}}`,
        `${anh([...truoc, ...nay])}{display:contents}`,
        `${anh(nay, " img")}{z-index:1}`,
        `${nay.map((g) => `${g} .nhan-mau>[data-cho~="${m.id}"]`).join()}{display:block}`,
      ];
    }),
  ].join("\n");
}

/**
 * Chạy trong <head> trước khi trang hiện ra, để người đã chọn màu không thấy nháy cam. Link xem lại có sẵn màu thì theo link.
 * Chỉ nhận mã có trong danh sách. Màu đã hết nhựa chỉ nhận ở trang xem lại, vì đó có thể là link của đơn đang làm.
 */
export const maDatMau = (ds: string[], het: string[]): string =>
  `try{var p=location.pathname,l=/\\/(mon|xem)\\//.test(p)&&new URLSearchParams(location.search).get("mau"),m=l||localStorage.getItem("${KHOA_MAU}");if(${JSON.stringify(ds)}.includes(m)||l&&/\\/xem\\//.test(p)&&${JSON.stringify(het)}.includes(l))document.documentElement.dataset.mau=m}catch{}`;
