import { z } from "zod";
import { dinhDangTien, type BacGia } from "./gia";
import { slugSchema, type Mon } from "./mon";

const GHI_GIA = "Ghi đủ số đồng, ví dụ 45.000";
/** Dưới mức này gần như chắc là gõ thiếu số 0. */
const GIA_IT_NHAT = 1000;
const gia = z.number(GHI_GIA).int(GHI_GIA).min(GIA_IT_NHAT, GHI_GIA).nullable();

/**
 * Giá một cái khi đặt từ 10, 30, 50, 100 cái. null là chủ shop chưa chốt, trang để trống ô đó.
 * Giá ở đây là giá bán. Giá vốn không bao giờ ghi vào repo.
 */
export const giaNhomSchema = z
  .object({ moc: z.array(z.number().int().min(2)).min(1), gia: z.record(slugSchema, z.array(gia)) })
  .superRefine(({ moc, gia }, ctx) => {
    const loi = (message: string) => ctx.addIssue({ code: "custom", message });
    if (moc.some((m, i) => i > 0 && m <= moc[i - 1]!)) loi("mốc số lượng phải tăng dần");
    for (const [slug, ds] of Object.entries(gia))
      if (ds.length !== moc.length) loi(`${slug}: cần đủ ${moc.length} ô giá, chưa có thì ghi null`);
  });
export type GiaNhom = z.infer<typeof giaNhomSchema>;

/** Giá từng mốc của một món. Món chưa có dòng giá thì mọi mốc đều trống. */
export const giaTungMoc = ({ moc, gia }: GiaNhom, slug: string): (number | null)[] =>
  moc.map((_, i) => gia[slug]?.[i] ?? null);

export const bacGia = (g: GiaNhom, slug: string): BacGia =>
  giaTungMoc(g, slug).flatMap((gia, i) => (gia === null ? [] : [{ tu: g.moc[i]!, gia }]));

/**
 * Đặt nhiều hơn thì không được đắt hơn. Dòng của món không còn đặt nhóm thì bỏ qua, vì giá đã đưa lên
 * từ trang quản trị có thể cũ hơn danh sách món.
 */
export function loiGiaNhom(
  g: GiaNhom,
  mon: readonly Pick<Mon, "slug" | "gia" | "datNhom">[],
): { o: string; chu: string }[] {
  return mon
    .filter((m) => m.datNhom)
    .flatMap((m) => {
      let truoc = { gia: m.gia, ten: "Giá lẻ" };
      return giaTungMoc(g, m.slug).flatMap((gia, i) => {
        if (gia === null) return [];
        const { ten, gia: cu } = truoc;
        truoc = { gia, ten: `Giá từ ${g.moc[i]} cái` };
        return gia > cu
          ? [
              {
                o: `gia.${m.slug}.${i}`,
                chu: `Đặt nhiều hơn mà giá lại cao hơn. ${ten} đang là ${dinhDangTien(cu, "vi")}.`,
              },
            ]
          : [];
      });
    });
}

export function kiemGiaNhom(g: GiaNhom, mon: Parameters<typeof loiGiaNhom>[1]): void {
  const [loi] = loiGiaNhom(g, mon);
  if (loi) throw new Error(`Giá nhóm, ${loi.o}: ${loi.chu}`);
}
