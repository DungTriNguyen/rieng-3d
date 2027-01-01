import { z } from "zod";
import type { Kenh } from "./kenh";

/** Chưa có thì ghi null, không ghi chuỗi rỗng, để quên điền và cố ý để trống không lẫn vào nhau. */
const chu = z.string().trim().min(1).nullable();

const TEN_MIEN: Record<Kenh, RegExp> = {
  zalo: /^zalo\.me$/,
  messenger: /^(m\.me|(www\.)?messenger\.com)$/,
  instagram: /^((www\.)?instagram\.com|ig\.me)$/,
  telegram: /^t\.me$/,
};
const link = (k: Kenh) =>
  z.url({ protocol: /^https$/, hostname: TEN_MIEN[k], error: `link ${k} phải là https và đúng tên miền` }).nullable();

/**
 * Link liên hệ và người bán, hiện cho mọi khách. Chỉ điền khi chủ shop gửi, vì repo và web ai cũng đọc được.
 * Chưa có link thì web vẫn soạn và chép lời nhắn, chưa có người bán thì web ghi "Đang cập nhật".
 */
export const cuaHangSchema = z.strictObject({
  lienHe: z.strictObject({
    zalo: link("zalo"),
    messenger: link("messenger"),
    instagram: link("instagram"),
    telegram: link("telegram"),
  }),
  nguoiBan: z.strictObject({
    ten: chu,
    diaChi: chu,
    /** 10 số, 12 số (số định danh cá nhân), hoặc 10 số kèm 3 số chi nhánh. */
    maSoThue: z
      .string()
      .regex(/^(\d{10}|\d{12}|\d{10}-\d{3})$/, "mã số thuế gồm 10 số, 12 số hoặc 10 số kèm 3 số chi nhánh")
      .nullable(),
  }),
});
export type CuaHang = z.infer<typeof cuaHangSchema>;
