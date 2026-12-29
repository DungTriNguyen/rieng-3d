"use client";

import { useSyncExternalStore } from "react";

/**
 * Đọc giá trị chỉ trình duyệt mới có. Trang dựng sẵn không có các giá trị này nên lần vẽ đầu trả về
 * giá trị của máy chủ, rồi mới đổi, nhờ vậy React không báo lệch.
 */
const khongDoi = () => () => {};
const MOT_GIO = 3_600_000;

/** Giờ hiện tại, làm tròn xuống theo giờ. Trên máy chủ là null. */
export function useLuc(): number | null {
  return useSyncExternalStore(
    khongDoi,
    () => Math.floor(Date.now() / MOT_GIO) * MOT_GIO,
    () => null,
  );
}

const ngheLui = (goi: () => void) => {
  addEventListener("popstate", goi);
  return () => removeEventListener("popstate", goi);
};

/** Phần sau dấu ? của địa chỉ. Không dùng useSearchParams vì nó đẩy cả khung món ra khỏi HTML dựng sẵn. */
export function useThamSo(): string {
  return useSyncExternalStore(
    ngheLui,
    () => location.search,
    () => "",
  );
}

export function useManHinh(dieuKien: string): boolean {
  return useSyncExternalStore(
    (goi) => {
      const m = matchMedia(dieuKien);
      m.addEventListener("change", goi);
      return () => m.removeEventListener("change", goi);
    },
    () => matchMedia(dieuKien).matches,
    () => false,
  );
}
