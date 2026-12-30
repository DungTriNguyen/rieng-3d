"use client";

import { useSyncExternalStore } from "react";
import { taoKhoNho } from "@/shared/lib/kho-nho";

/**
 * Danh sách đang soạn. Là tên của nhiều người nên chỉ giữ trong thẻ trình duyệt đang mở, đóng thẻ là mất,
 * không để lại trên máy dùng chung như localStorage. Không gửi lên máy chủ, không vào link.
 */
const KHOA = "p6-nhom";

export type Nhom = {
  tho: string;
  mon: string;
  kieu: string;
  /** Mỗi người một màu. */
  rieng: boolean;
  /** Màu của từng người theo khoaTen. Ai chưa chọn thì theo màu chung. */
  mau: Record<string, string>;
  ngay: string;
};

const TRONG: Nhom = { tho: "", mon: "", kieu: "", rieng: false, mau: {}, ngay: "" };

function docCu(): Nhom {
  try {
    const x: unknown = JSON.parse(sessionStorage.getItem(KHOA) ?? "null");
    if (!x || typeof x !== "object") return TRONG;
    // Kho cũ có thể thiếu hoặc sai kiểu một mục, mục nào sai thì lấy mặc định.
    const dung = Object.entries(TRONG).map(([k, md]) => {
      const v = (x as Record<string, unknown>)[k];
      return [k, v !== null && typeof v === typeof md ? v : md];
    });
    return Object.fromEntries(dung) as Nhom;
  } catch {
    return TRONG;
  }
}

const kho = taoKhoNho(docCu, (moi) => {
  try {
    sessionStorage.setItem(KHOA, JSON.stringify(moi));
  } catch {
    // Trình duyệt chặn lưu thì danh sách chỉ mất khi tải lại trang.
  }
});

export const suaNhom = (moi: Partial<Nhom>) => kho.ghi({ ...kho.doc(), ...moi });
export const xoaNhom = () => suaNhom({ tho: "", mau: {} });
export const useNhom = (): Nhom => useSyncExternalStore(kho.nghe, kho.doc, () => TRONG);
