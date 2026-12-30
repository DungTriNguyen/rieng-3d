import { chuanHoa } from "./chu-khac";
import type { LuaChon } from "./gia";

/** Bỏ các chữ dễ nhìn nhầm: I, L, O, U. */
const BANG = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/**
 * Mã 4 ký tự tính từ chính các lựa chọn. Khách đổi một chữ là mã đổi,
 * nên shop và khách nhìn mã là biết có đang nói về cùng một bản hay không.
 */
export function maDoiChieu(maMon: string, chon: LuaChon): string {
  return maTu([maMon, chuanHoa(chon.chu), chon.kieu, chon.mau, chon.soLuong]);
}

export function maTu(phan: readonly (string | number)[]): string {
  const chuoi = phan.join("\u0001");
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(chuoi)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = (h ^ (h >>> 13)) >>> 0;
  let ma = "";
  for (let i = 0; i < 4; i++) ma += BANG[(h >>> (i * 5)) & 31];
  return ma;
}
