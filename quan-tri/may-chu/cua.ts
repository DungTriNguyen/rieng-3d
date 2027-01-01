import type { Env } from "./env";

/** Phần của ctx mà Cloudflare Access điền vào khi đã cho người này qua. Không có nghĩa là chưa qua Access. */
type NguoiVao = { access?: { getIdentity(): Promise<{ email?: string } | undefined> } | undefined };
type KetQua = { duoc: true } | { duoc: false; chu: string };

/** Hai lớp: Access đã cho qua, và email nằm trong danh sách. Thiếu lớp nào cũng đóng cửa. */
export async function kiemCua(ctx: NguoiVao, env: Pick<Env, "EMAIL_QUAN_TRI">): Promise<KetQua> {
  if (!ctx.access) return { duoc: false, chu: "Chưa bật Cloudflare Access cho Worker này." };
  const cho = (env.EMAIL_QUAN_TRI ?? "")
    .split(",")
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
  if (!cho.length) return { duoc: false, chu: "Chưa đặt biến bí mật EMAIL_QUAN_TRI." };
  const email = (await ctx.access.getIdentity())?.email?.toLowerCase();
  return email && cho.includes(email) ? { duoc: true } : { duoc: false, chu: "Email này không có quyền vào." };
}

/** Lệnh làm thay đổi dữ liệu phải bấm từ chính trang quản trị, không nhận lệnh gửi từ web khác. */
export const tuTrangNay = (req: Request): boolean =>
  req.method === "GET" || req.headers.get("origin") === new URL(req.url).origin;
