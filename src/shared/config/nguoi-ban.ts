/**
 * Thông tin người bán, hiện ở chân trang và trang liên hệ. Chưa có thì để null, web ghi "đang cập nhật".
 * Chỉ điền khi chủ shop gửi, vì repo và trang này ai cũng đọc được.
 */
export const nguoiBan: Record<"ten" | "diaChi" | "maSoThue", string | null> = {
  ten: null,
  diaChi: null,
  maSoThue: null,
};
