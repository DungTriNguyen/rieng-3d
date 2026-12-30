"use client";

import { useSyncExternalStore } from "react";
import { DAI_TOI_DA } from "@/domain/chu-khac";
import { taoKhoNho } from "@/shared/lib/kho-nho";

/** Tên khách gõ ở trang này thì sang trang khác vẫn còn. Chỉ nằm trong máy khách, không gửi đi đâu. */
const KHOA = "p6-ten";

const kho = taoKhoNho(
  () => {
    try {
      return (localStorage.getItem(KHOA) ?? "").slice(0, DAI_TOI_DA);
    } catch {
      return "";
    }
  },
  (moi) => {
    try {
      localStorage.setItem(KHOA, moi);
    } catch {
      // Trình duyệt chặn lưu thì tên chỉ mất khi đóng trang.
    }
  },
);

export const datTen = kho.ghi;

export function useTen(): string {
  return useSyncExternalStore(kho.nghe, kho.doc, () => "");
}
