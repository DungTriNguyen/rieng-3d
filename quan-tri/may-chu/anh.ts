import type { R2Bucket } from "@cloudflare/workers-types";
import { tepAnhGoc } from "@/domain/ban-dang";
import { dsAnhThat, type MonSua } from "@/domain/mon-sua";
import type { DaTaiAnh, LoiO } from "../chung/api";
import { maAnh } from "../chung/ma-anh";

/** Trình duyệt đã thu ảnh về cạnh dài 1800 px, ảnh nặng nhất chừng 1,5 MB. */
const NANG_NHAT = 4 * 1024 * 1024;

const loi = (status: number, chu: string) =>
  Response.json({ loi: [{ o: "", chu }] } satisfies { loi: LoiO[] }, { status });

/** ma: 16 ký tự đầu của SHA-256, nên một địa chỉ luôn là một ảnh. Ảnh không bao giờ xóa vì các bản cũ còn dùng. */
export async function xuLyAnh(req: Request, kho: R2Bucket, ma: string): Promise<Response> {
  if (req.method === "GET") {
    const anh = await kho.get(tepAnhGoc(ma));
    if (!anh) return loi(404, "Không có ảnh này.");
    return new Response(anh.body as unknown as ReadableStream, {
      headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=31536000, immutable" },
    });
  }
  if (Number(req.headers.get("content-length")) > NANG_NHAT) return loi(413, "Ảnh quá nặng.");
  const than = await req.arrayBuffer();
  if (than.byteLength > NANG_NHAT) return loi(413, "Ảnh quá nặng.");
  const [a, b, c] = new Uint8Array(than);
  if (a !== 0xff || b !== 0xd8 || c !== 0xff) return loi(415, "Tệp này không phải ảnh JPEG.");
  if ((await maAnh(than)) !== ma) return loi(400, "Ảnh bị hỏng trên đường gửi. Thử tải lại.");
  await kho.put(tepAnhGoc(ma), than, { httpMetadata: { contentType: "image/jpeg" } });
  return Response.json({ ma } satisfies DaTaiAnh);
}

/** Các ảnh món đang dùng mà kho không có. Build sẽ dừng vì chúng, nên báo ngay lúc bấm đưa lên. */
export async function anhThieu(kho: R2Bucket, sua: MonSua): Promise<string[]> {
  const can = dsAnhThat(sua);
  if (!can.length) return [];
  const co = new Set<string>();
  let cursor: string | undefined;
  do {
    const trang = await kho.list({ prefix: tepAnhGoc("").replace(/\.jpg$/, ""), ...(cursor && { cursor }) });
    for (const o of trang.objects) co.add(o.key);
    cursor = trang.truncated ? trang.cursor : undefined;
  } while (cursor);
  return can.filter((x) => !co.has(tepAnhGoc(x.ma))).map((x) => x.tep);
}
