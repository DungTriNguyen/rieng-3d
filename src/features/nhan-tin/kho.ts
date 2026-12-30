import { taoKhoNho } from "@/shared/lib/kho-nho";

/** Lời nhắn đang mở trong hộp, null là hộp đang đóng. Nút ở trang nào cũng mở chung một hộp. */
export const khoNhan = taoKhoNho<{ loi: string } | null>(() => null);

export function moNhanTin(loi: string): void {
  khoNhan.ghi({ loi });
}
