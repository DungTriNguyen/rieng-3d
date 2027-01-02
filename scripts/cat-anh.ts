import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import type { ThongSoAnh } from "@/domain/mon";

const CO = [360, 540, 800, 1200, 1800, 2600];
const DUOI = ["avif", "webp"] as const;

const tepAnh = (ten: string, ma: string, co: number, duoi: string) => `${ten}.${ma}-${co}.${duoi}`;
/** Mọi tệp đã cắt ra từ một ảnh. */
export const tepDaCat = (ten: string, { ma, co }: ThongSoAnh): string[] =>
  co.flatMap((c) => DUOI.map((d) => tepAnh(ten, ma, c, d)));

/**
 * Cắt một ảnh gốc thành đủ cỡ vào thư mục ra, tệp nào có rồi thì thôi. Trả về thông số ghi vào anh.json.
 * Mã tính từ nội dung ảnh, nên thay ảnh là đổi địa chỉ và trình duyệt không giữ bản cũ.
 * effort: nén kỹ tới đâu. 5 cho ảnh cắt trên máy, 3 cho ảnh cắt lúc build, nhanh hơn 7 lần mà chỉ nặng hơn 2 phần 10.
 */
export async function catAnh(ten: string, duLieu: Buffer, ra: string, effort: number): Promise<ThongSoAnh> {
  const ma = createHash("sha256").update(duLieu).digest("hex").slice(0, 8);
  const anh = sharp(duLieu).rotate();
  const { autoOrient } = await sharp(duLieu).metadata();
  const { width: rong, height: cao } = autoOrient;
  const co = [...new Set([...CO.filter((c) => c < rong), Math.min(rong, CO.at(-1)!)])];
  await Promise.all(
    co.flatMap((c) => {
      const nho = anh.clone().resize({ width: c, withoutEnlargement: true });
      const nen = {
        avif: () => nho.clone().avif({ quality: 58, effort }),
        webp: () => nho.clone().webp({ quality: 80, effort }),
      };
      return DUOI.map((d) => [nen[d], join(ra, tepAnh(ten, ma, c, d))] as const)
        .filter(([, tep]) => !existsSync(tep))
        .map(([nen, tep]) => nen().toFile(tep));
    }),
  );
  const { dominant: d } = await sharp(duLieu).resize(64).stats();
  const nen = `#${[d.r, d.g, d.b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
  return { ma, rong, cao, co, nen };
}
