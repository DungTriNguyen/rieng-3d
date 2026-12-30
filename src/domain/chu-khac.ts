/** Luật cho chữ khách gõ: ký tự nào khắc được, dài tới đâu thì còn in được nét. */

/** Chữ Latin có dấu, số, khoảng trắng và vài dấu câu có trong cả hai phông. */
const KY_TU_DUOC = /^[\p{Script=Latin}\p{M}0-9 .,&'’!?+\-/]$/u;

export const DAI_TOI_DA = 40;

/** Gộp dấu về một dạng, bỏ khoảng trắng thừa. Cùng một tên thì phải ra cùng một chuỗi. */
export function chuanHoa(chu: string): string {
  return chu.normalize("NFC").replace(/\s+/g, " ").trim();
}

export function kyTuKhongKhacDuoc(chu: string): string[] {
  return [...new Set([...chu.normalize("NFC")].filter((k) => !KY_TU_DUOC.test(k) && !/\s/.test(k)))];
}

export type VungKhac = { rongMm: number; caoMm: number; capToiThieuMm: number };
/** rongEm: bề rộng chuỗi chữ; hoaEm: chiều cao chữ hoa. Cả hai tính theo cỡ chữ bằng 1. */
export type DoChu = { rongEm: number; hoaEm: number };

export type KetQuaVua = { vua: boolean; hoaMm: number; day: number };

/**
 * Chữ được phóng to nhất có thể trong vùng khắc. Nếu chữ hoa còn thấp hơn mức nhỏ nhất in được thì là quá dài.
 * day: phần bề rộng đã dùng so với mức dài nhất cho phép, trên 1 là quá dài.
 */
export function xemVua(chu: DoChu, vung: VungKhac): KetQuaVua {
  if (chu.rongEm <= 0) return { vua: true, hoaMm: vung.caoMm, day: 0 };
  const hoaMm = Math.min(vung.caoMm, (vung.rongMm / chu.rongEm) * chu.hoaEm);
  const day = (chu.rongEm / chu.hoaEm) * (vung.capToiThieuMm / vung.rongMm);
  return { vua: day <= 1, hoaMm, day };
}

export type LoiChu = { loai: "ky-tu"; kyTu: string[] } | { loai: "qua-dai" } | null;

export function xetChu(chu: string, vua: KetQuaVua): LoiChu {
  const kyTu = kyTuKhongKhacDuoc(chu);
  if (kyTu.length) return { loai: "ky-tu", kyTu };
  return vua.vua ? null : { loai: "qua-dai" };
}

/** Lấy phông đầu tiên còn chứa vừa chữ. Không phông nào vừa thì trả phông cuối kèm kết quả quá dài. */
export function chonPhong<P extends string>(
  phong: readonly P[],
  tinh: (p: P) => KetQuaVua,
): { phong: P; vua: KetQuaVua } {
  let cuoi!: { phong: P; vua: KetQuaVua };
  for (const p of phong) {
    cuoi = { phong: p, vua: tinh(p) };
    if (cuoi.vua.vua) break;
  }
  return cuoi;
}
