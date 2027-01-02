import type { LoiO } from "../chung/api";
import { chuChung } from "./chu";

export type KetQua<T> = { duoc: true; than: T } | { duoc: false; loi: LoiO[] };
const hong = (chu: string): { duoc: false; loi: LoiO[] } => ({ duoc: false, loi: [{ o: "", chu }] });

export async function goi<T>(kieu: "GET" | "PUT" | "POST", duong: string, than?: unknown): Promise<KetQua<T>> {
  let r: Response;
  try {
    r = await fetch(duong, {
      method: kieu,
      // Nhờ dòng này mà khi hết phiên, Access trả mã 401 thay vì chuyển sang trang đăng nhập.
      headers: { "x-requested-with": "XMLHttpRequest" },
      body: than === undefined ? null : than instanceof Blob ? than : JSON.stringify(than),
    });
  } catch {
    return hong(chuChung.matMang);
  }
  if (r.status === 401) return hong(chuChung.hetPhien);
  const tra: unknown = await r.json().catch(() => null);
  if (r.ok && tra) return { duoc: true, than: tra as T };
  return tra && typeof tra === "object" && "loi" in tra
    ? { duoc: false, loi: tra.loi as LoiO[] }
    : hong(chuChung.matMang);
}
