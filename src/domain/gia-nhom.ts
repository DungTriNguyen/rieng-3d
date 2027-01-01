import { z } from "zod";
import type { BacGia } from "./gia";
import { slugSchema, type Mon } from "./mon";

/**
 * Giá một cái khi đặt từ 10, 30, 50, 100 cái. null là chủ shop chưa chốt, trang để trống ô đó.
 * Giá ở đây là giá bán. Giá vốn không bao giờ ghi vào repo.
 */
export const giaNhomSchema = z
  .object({
    moc: z.array(z.number().int().min(2)).min(1),
    gia: z.record(slugSchema, z.array(z.number().int().positive().nullable())),
  })
  .superRefine(({ moc, gia }, ctx) => {
    const loi = (message: string) => ctx.addIssue({ code: "custom", message });
    if (moc.some((m, i) => i > 0 && m <= moc[i - 1]!)) loi("mốc số lượng phải tăng dần");
    for (const [slug, ds] of Object.entries(gia))
      if (ds.length !== moc.length) loi(`${slug}: cần đủ ${moc.length} ô giá, chưa có thì ghi null`);
  });
export type GiaNhom = z.infer<typeof giaNhomSchema>;

export const bacGia = ({ moc, gia }: GiaNhom, slug: string): BacGia =>
  (gia[slug] ?? []).flatMap((g, i) => (g === null ? [] : [{ tu: moc[i]!, gia: g }]));

/** Món đặt nhóm nào cũng phải có dòng giá, và đặt nhiều hơn thì không được đắt hơn. */
export function kiemGiaNhom({ gia }: GiaNhom, mon: readonly Pick<Mon, "slug" | "gia" | "datNhom">[]): void {
  for (const slug of Object.keys(gia))
    if (!mon.some((m) => m.slug === slug && m.datNhom)) throw new Error(`Giá nhóm: ${slug} không phải món đặt nhóm`);
  for (const m of mon.filter((x) => x.datNhom)) {
    const ds = gia[m.slug];
    if (!ds) throw new Error(`Giá nhóm: thiếu dòng của món ${m.slug}`);
    const coGia = [m.gia, ...ds.filter((g) => g !== null)];
    if (coGia.some((g, i) => i > 0 && g > coGia[i - 1]!))
      throw new Error(`Giá nhóm: món ${m.slug} đặt nhiều hơn mà giá một cái lại cao hơn`);
  }
}
