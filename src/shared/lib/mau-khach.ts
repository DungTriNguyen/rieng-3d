"use client";

import { useSyncExternalStore } from "react";
import { KHOA_MAU as KHOA } from "./css-mau";
import { taoKhoNho } from "./kho-nho";

/** Màu khách chọn cho cả web. Chỉ nằm trong máy khách. Màu hiện ra nhờ CSS theo <html data-mau> (css-mau.ts). */
/** Đủ cho ảnh màu mới tải xong trên mạng chậm, sau đó bỏ ảnh cũ nằm dưới. */
const GIU_ANH_CU_MS = 4000;

let hen: ReturnType<typeof setTimeout> | undefined;

/** Đổi màu đang hiện mà không nhớ lại, dùng khi mở link có màu của người khác. "" là về màu của shop. */
export function hienMau(id: string): void {
  const d = document.documentElement.dataset;
  const cu = d.mau ?? "";
  if (cu === id) return;
  d.mauTruoc = cu;
  if (id) d.mau = id;
  else delete d.mau;
  clearTimeout(hen);
  hen = setTimeout(() => delete d.mauTruoc, GIU_ANH_CU_MS);
}

const kho = taoKhoNho<string>(
  () => {
    try {
      return localStorage.getItem(KHOA) ?? "";
    } catch {
      return "";
    }
  },
  (moi) => {
    try {
      if (moi) localStorage.setItem(KHOA, moi);
      else localStorage.removeItem(KHOA);
    } catch {
      // Trình duyệt chặn lưu thì màu chỉ mất khi đóng trang.
    }
  },
);

export const docMau = kho.doc;

export function datMau(id: string): void {
  kho.ghi(id);
  hienMau(id);
}

/** Mã màu khách đã chọn, "" là chưa chọn. Có thể là mã cũ không còn trong danh sách, nơi dùng tự tìm lại. */
export function useMau(): string {
  return useSyncExternalStore(kho.nghe, kho.doc, () => "");
}
