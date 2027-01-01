import { z } from "zod";

const nguyen = (it: number, nhieu: number) => {
  const chu = `Ghi số nguyên từ ${it} đến ${nhieu}`;
  return z.number(chu).int(chu).min(it, chu).max(nhieu, chu);
};
const SAI_SO = "Ghi số từ 0,05 đến 5";
/** Chủ shop gõ bằng cm, ở đây giữ bằng mm. */
const CANH = "Ghi số từ 5 đến 100";

export const dieuKhoanSchema = z.object({
  /** true: chủ shop chưa chốt. Trang ghi rõ là bản nháp và không lên Google. */
  demo: z.boolean(),
  baoLoiNgay: nguyen(1, 90),
  /** Không cho 0, vì câu chữ trên web đang nói có cọc. Bỏ hẳn cọc thì phải sửa cả câu chữ. */
  datCocPhanTram: nguyen(1, 100),
  suaHinhLan: nguyen(1, 20),
  giaoHangNgay: z
    .tuple([nguyen(1, 60), nguyen(1, 60)])
    .refine(([it, nhieu]) => it <= nhieu, { path: [1], message: "Không được ít hơn số ngày nhanh nhất" }),
  /** Món làm theo số đo được lệch tối đa bao nhiêu so với hình đã duyệt. */
  saiSoMm: z.number(SAI_SO).min(0.05, SAI_SO).max(5, SAI_SO),
  /** Cạnh dài hơn số này thì phải in nhiều mảnh rồi ghép. */
  canhDaiNhatMm: z.number(CANH).int(CANH).min(50, CANH).max(1000, CANH),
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
