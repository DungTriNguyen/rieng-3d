import { z } from "zod";
import { DS_TEP_SUA } from "./tep-sua";

/** Nơi để bản mới nhất trên R2. Trang quản trị ghi, build của web khách đọc. */
export const KHO_BAN_DANG = { thung: "rieng-3d-noi-dung", tep: "ban-dang.json" } as const;
/** Ảnh món chủ shop tải lên, nằm cùng thùng. */
export const tepAnhGoc = (ma: string): string => `anh-${ma}.jpg`;

/** Một lần bấm "Đưa lên web". Chỉ gồm các tệp đã sửa từ trang quản trị, còn lại lấy trong repo. */
export const banDangSchema = z.strictObject({
  ban: z.int().positive(),
  luc: z.iso.datetime(),
  tep: z.partialRecord(z.enum(DS_TEP_SUA), z.unknown()),
});
export type BanDang = z.infer<typeof banDangSchema>;

/** Tệp /phien-ban.json của web khách, cho biết web đang chạy bản nào. ban là 0 khi chưa lấy bản nào từ trang quản trị. */
export const phienBanSchema = z.object({
  ban: z.int().nonnegative(),
  luc: z.string().nullable(),
  diaChi: z.string().nullable(),
});
export type PhienBan = z.infer<typeof phienBanSchema>;
