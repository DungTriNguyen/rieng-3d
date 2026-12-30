import { z } from "zod";

export const dieuKhoanSchema = z.object({
  /** true: chủ shop chưa chốt. Trang ghi rõ là bản nháp và không lên Google. */
  demo: z.boolean(),
  baoLoiNgay: z.number().int().positive(),
  datCocPhanTram: z.number().int().min(0).max(100),
  suaHinhLan: z.number().int().positive(),
  giaoHangNgay: z.tuple([z.number().int(), z.number().int()]),
});
export type DieuKhoan = z.infer<typeof dieuKhoanSchema>;

export const NHOM_HOI = ["dat-hang", "chu-khac", "nhua", "giao-doi"] as const;
export type NhomHoi = (typeof NHOM_HOI)[number];

export const hoiDapSchema = z.object({
  hoi: z.string().min(8).endsWith("?"),
  dap: z.string().min(20),
  nhom: z.enum(NHOM_HOI),
  /** Câu hay hỏi nhất thì hiện cả ở trang chủ. */
  trangChu: z.boolean().default(false),
});
export type HoiDap = z.infer<typeof hoiDapSchema>;
