"use client";

import { useSyncExternalStore } from "react";
import { docDanhSach, type MucLuu } from "@/domain/danh-sach";
import { taoKhoNho } from "@/shared/lib/kho-nho";

const KHOA = "p6-danh-sach";
type Ds = readonly MucLuu[];

/** undefined: trình duyệt không cho dùng bộ nhớ. */
function docMay(): Ds | undefined {
  try {
    return docDanhSach(localStorage.getItem(KHOA));
  } catch {
    return undefined;
  }
}

const kho = taoKhoNho<Ds>(
  () => docMay() ?? [],
  (moi) => {
    try {
      localStorage.setItem(KHOA, JSON.stringify(moi));
    } catch {
      // Không lưu được thì danh sách chỉ còn tới khi đóng trang.
    }
  },
);

/** Đọc lại từ máy trước khi sửa, vì khách có thể đang mở món ở nhiều thẻ. */
export function suaDanhSach(sua: (ds: Ds) => Ds): void {
  kho.ghi(sua(docMay() ?? kho.doc()));
}

function nghe(goi: () => void): () => void {
  const theKhac = (e: StorageEvent) => e.key === KHOA && kho.ghi(docMay() ?? []);
  const thoi = kho.nghe(goi);
  addEventListener("storage", theKhac);
  return () => {
    thoi();
    removeEventListener("storage", theKhac);
  };
}

/** null là lúc chưa đọc máy khách, để trang dựng sẵn không hiện nhầm "chưa lưu món nào". */
export function useDanhSach(): Ds | null {
  return useSyncExternalStore(nghe, kho.doc, () => null);
}
