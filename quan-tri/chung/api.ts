import type { PhienBan } from "@/domain/ban-dang";
import type { KieuKhac } from "@/domain/mon";
import type { MotMonSua } from "@/domain/mon-sua";
import type { TepSua } from "@/domain/tep-sua";

/** Những gì máy chủ trả về, dùng chung cho hai phía. */
export type TrangThai = {
  /** Các tệp có bản nháp khác với những gì đã đưa lên. */
  daSua: TepSua[];
  /** Lần đưa lên gần nhất. */
  dang: { ban: number; luc: string } | null;
  /** Bản web khách đang chạy. null là không đọc được. */
  web: PhienBan | null;
};
/** Những gì màn hình sửa cần biết về món và màu. */
export type DanhMuc = {
  mau: { id: string; ten: string; hex: string }[];
  /** Các món đặt được theo nhóm. gia là giá lẻ, tính cả chỗ vừa sửa ở mục Món và ảnh. */
  nhom: { slug: string; ten: string; gia: number }[];
  /** Mọi món trong repo. goc là món khi chưa sửa gì từ trang quản trị. */
  mon: { slug: string; ma: string; giaTu: boolean; kieu: KieuKhac[]; mau: string[]; goc: MotMonSua }[];
};
export type DaTaiAnh = { ma: string };
export type TepDaLuu = {
  noiDung: unknown;
  /** Số lần đã lưu, gửi kèm khi lưu để không đè lên máy khác. */ lan: number;
};
/** da-goi: Cloudflare đã nhận lệnh build. chua-dat: chưa có Deploy Hook. loi: gọi mà không được. */
export type KetQuaDuaLen = { ban: number; goi: "da-goi" | "chua-dat" | "loi" };
/** o: ô bị sai, ví dụ "lienHe.zalo". Chuỗi rỗng là lỗi chung. */
export type LoiO = { o: string; chu: string };
