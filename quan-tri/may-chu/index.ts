import type { ExecutionContext } from "@cloudflare/workers-types";
import { xuLyApi } from "./api";
import { kiemCua, tuTrangNay } from "./cua";
import type { Env } from "./env";
import { trangDong, trangTinh } from "./trang";

const loi = (status: number, chu: string) => Response.json({ loi: [{ o: "", chu }] }, { status });

async function traLoi(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const cua = await kiemCua(ctx, env);
  if (!cua.duoc) return trangDong(cua.chu);
  const duong = new URL(req.url).pathname;
  if (!duong.startsWith("/api/")) return trangTinh(duong);
  if (!tuTrangNay(req)) return loi(403, "Lệnh này không gửi từ trang quản trị.");
  try {
    return await xuLyApi(req, env);
  } catch (e) {
    console.error(e);
    return loi(500, "Máy chủ gặp lỗi. Thử lại sau ít phút, chữ bạn vừa gõ vẫn còn trên trang này.");
  }
}

const BAO_VE = {
  "content-security-policy":
    "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "x-content-type-options": "nosniff",
  "x-robots-tag": "noindex, nofollow",
  "referrer-policy": "no-referrer",
};

const worker = {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const r = await traLoi(req, env, ctx);
    for (const [k, v] of Object.entries(BAO_VE)) r.headers.set(k, v);
    return r;
  },
};
export default worker;
