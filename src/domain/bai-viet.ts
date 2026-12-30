import { z } from "zod";
import { ngaySchema, seoSchema, slugSchema, type MonDayDu } from "./mon";
import type { DieuKhoan } from "./dieu-khoan";
import { hienSoNgay } from "./gia";
import type { NgonNgu } from "./ngon-ngu";

/** Trang chữ, hiện chỉ có chính sách. Mỗi trang chia thành mục, mỗi mục có tiêu đề, đoạn, ý và món đi kèm. */
const mucSchema = z.object({
  de: z.string().min(3),
  doan: z.array(z.string().min(30)).default([]),
  y: z.array(z.string().min(8)).default([]),
  mon: z.array(slugSchema).default([]),
  /** Link sang trang khác của web, đặt cuối mục. */
  dan: z.object({ ten: z.string().min(4), duong: z.string().startsWith("/") }).optional(),
  /** Mục nói về một tầm tiền thì mọi món trong mục phải đúng tầm đó, giá đổi mà quên sửa bài là build dừng. */
  gia: z.tuple([z.number().int().nonnegative(), z.number().int().positive()]).optional(),
});

export const chinhSachSchema = z.object({
  slug: slugSchema,
  slugCu: z.array(slugSchema).default([]),
  ten: z.string().min(4),
  tieuDe: z.string().min(8),
  moDau: z.string().min(60),
  seo: seoSchema,
  capNhat: ngaySchema,
  muc: z.array(mucSchema).min(1),
});
export type ChinhSach = z.infer<typeof chinhSachSchema>;

export type MucDayDu = Omit<z.infer<typeof mucSchema>, "mon"> & { mon: MonDayDu[] };
export type ChinhSachDayDu = Omit<ChinhSach, "muc"> & { muc: MucDayDu[] };

/** 0.5 viết là 0,5 trong tiếng Việt. */
export const soThapPhan = (x: number, nn: NgonNgu): string => (nn === "vi" ? String(x).replace(".", ",") : String(x));

/** Con số chính sách chỉ nằm ở dieu-khoan.json. Trong bài viết {baoLoiNgay}, web tự điền. */
export function dienSo(chu: string, k: DieuKhoan, nn: NgonNgu): string {
  const so: Record<string, string> = {
    baoLoiNgay: String(k.baoLoiNgay),
    datCocPhanTram: String(k.datCocPhanTram),
    suaHinhLan: String(k.suaHinhLan),
    giaoHangNgay: hienSoNgay(k.giaoHangNgay, nn),
    saiSoMm: soThapPhan(k.saiSoMm, nn),
  };
  return chu.replace(/\{(\w+)\}/g, (_, ten: string) => {
    const x = so[ten];
    if (x === undefined) throw new Error(`Không có con số {${ten}} trong dieu-khoan.json`);
    return x;
  });
}
