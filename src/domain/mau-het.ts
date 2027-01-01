import { z } from "zod";
import { slugSchema } from "./mon";

/** Mã các màu nhựa đang hết. Màu hết thì ẩn khỏi mọi chỗ chọn, có nhựa lại thì bỏ khỏi danh sách này. */
export const mauHetSchema = z.array(slugSchema);

/**
 * Câu báo lỗi, hoặc null khi dùng được. Món nào cũng phải còn ít nhất một màu để khách chọn.
 * Mã không có trong bảng màu thì bỏ qua, vì bản đã đưa lên từ trang quản trị có thể cũ hơn bảng màu.
 */
export function loiMauHet(
  het: readonly string[],
  mau: readonly { id: string }[],
  mon: readonly { ten: string; mau: readonly string[] }[],
): string | null {
  if (mau.every((m) => het.includes(m.id))) return "Phải còn ít nhất một màu để khách chọn.";
  const trong = mon.find((m) => m.mau.every((id) => het.includes(id)));
  return trong ? `${trong.ten}: hết sạch màu, phải còn ít nhất một màu.` : null;
}
