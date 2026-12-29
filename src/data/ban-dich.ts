/**
 * Ghép bản dịch lên bản gốc tiếng Việt (ADR-004). Bản dịch chỉ chứa phần chữ, giá và số liệu lấy ở bản gốc.
 * Thiếu, thừa hoặc lệch số mục thì ném lỗi, build dừng ngay.
 */
import { laChuViet } from "@/domain/ngon-ngu";

type Nhanh = Record<string, unknown>;
const laNhanh = (x: unknown): x is Nhanh => typeof x === "object" && x !== null && !Array.isArray(x);

/** Chỗ này để tên người và câu chúc tiếng Việt cũng được. */
const GIU_NGUYEN = new Set(["goiY", "cau", "nguoiChup", "tacGia", "thietKe"]);

function gop(goc: unknown, dich: unknown, noi: string): unknown {
  if (dich === undefined) return goc;
  if (Array.isArray(goc) && Array.isArray(dich)) {
    if (goc.length !== dich.length)
      throw new Error(`Bản dịch lệch ở ${noi}: bản gốc có ${goc.length} mục, bản dịch có ${dich.length}`);
    return goc.map((x: unknown, i) => gop(x, dich[i], `${noi}[${i + 1}]`));
  }
  if (laNhanh(goc) && laNhanh(dich)) {
    const thua = Object.keys(dich).filter((k) => !(k in goc));
    if (thua.length) throw new Error(`Bản dịch thừa ở ${noi}: ${thua.join(", ")}`);
    return Object.fromEntries(Object.entries(goc).map(([k, x]) => [k, gop(x, dich[k], `${noi}.${k}`)]));
  }
  if (typeof goc !== typeof dich) throw new Error(`Bản dịch sai kiểu ở ${noi}`);
  return dich;
}

/** Các câu tiếng Việt còn nguyên sau khi ghép. */
function conSot(goc: unknown, moi: unknown, noi: string): string[] {
  if (typeof goc === "string") return goc === moi && laChuViet(goc) ? [noi] : [];
  if (Array.isArray(goc)) return goc.flatMap((x: unknown, i) => conSot(x, (moi as unknown[])[i], `${noi}[${i + 1}]`));
  if (laNhanh(goc))
    return Object.entries(goc).flatMap(([k, x]) =>
      GIU_NGUYEN.has(k) && !laDsNhanh(x) ? [] : conSot(x, (moi as Nhanh)[k], `${noi}.${k}`),
    );
  return [];
}
const laDsNhanh = (x: unknown) => Array.isArray(x) && x.some(laNhanh);

/** khoa: trường dùng để tìm bản dịch của từng mục, ví dụ slug. */
export function ghepBanDich(ten: string, goc: readonly unknown[], dich: Nhanh, khoa: string): unknown[] {
  const ds = (goc as Nhanh[]).map((x) => ({ x, ma: String(x[khoa]) }));
  const la = Object.keys(dich).filter((k) => !ds.some((d) => d.ma === k));
  if (la.length) throw new Error(`Bản dịch ${ten} có mục không còn trong bản gốc: ${la.join(", ")}`);
  const moi = ds.map(({ x, ma }) => gop(x, dich[ma], `${ten} ${ma}`));
  const sot = ds.flatMap(({ x, ma }, i) => conSot(x, moi[i], `${ten} ${ma}`));
  if (sot.length) throw new Error(`Thiếu bản tiếng Anh, thêm vào src/content/en/: ${sot.join("; ")}`);
  return moi;
}
