/**
 * Các tệp trong content/ sửa được từ trang quản trị (ADR-005). Tên ngoài danh sách này bị từ chối ở mọi nơi.
 * Không dùng Zod ở đây, vì tệp này chạy cả trên trình duyệt.
 */
export const DS_TEP_SUA = ["cua-hang"] as const;
export type TepSua = (typeof DS_TEP_SUA)[number];

export const laTepSua = (ten: string): ten is TepSua => (DS_TEP_SUA as readonly string[]).includes(ten);
