import { chonPhong, chuanHoa, xemVua, type DoChu, type KetQuaVua } from "@/domain/chu-khac";
import type { PhongKhac } from "@/domain/mon";
import { phongKhac } from "@/shared/config/brand";

/** Đo chữ và ghép tên phông cho canvas. Chỉ chạy ở trình duyệt. */

let but: CanvasRenderingContext2D | null = null;

export function hoPhong(phong: PhongKhac): string {
  return getComputedStyle(document.documentElement).getPropertyValue(phongKhac[phong].bien).trim() || "sans-serif";
}

export function phongCanvas(phong: PhongKhac, co: number): string {
  return `${phongKhac[phong].rong} ${phongKhac[phong].dam} ${co}px ${hoPhong(phong)}`;
}

/** Mạng treo thì chờ tối đa chừng này rồi đo bằng phông thay thế, để nút gửi không bị kẹt mãi. */
const CHO_PHONG_MS = 4000;

/**
 * Đợi phông tải xong rồi mới đo, không thì canvas dùng phông thay thế.
 * Chỉ gọi tên phông đầu: phông thay thế của Next.js trỏ tới phông có sẵn trên máy, máy không có (Android)
 * thì cả lượt tải bị báo lỗi. Mạng hỏng thì vẫn đo bằng phông thay thế.
 */
export function doiPhong(): Promise<unknown> {
  const tai = Promise.allSettled(
    (["lon", "nho"] as const).map((p) =>
      document.fonts.load(`${phongKhac[p].rong} ${phongKhac[p].dam} 80px ${hoPhong(p).split(",")[0]}`, "Ắn"),
    ),
  );
  return Promise.race([tai, new Promise((xong) => setTimeout(xong, CHO_PHONG_MS))]);
}

export function doChu(chu: string, phong: PhongKhac): DoChu {
  but ??= document.createElement("canvas").getContext("2d");
  if (!but) return { rongEm: 0, hoaEm: 0.7 };
  but.font = phongCanvas(phong, 200);
  return {
    rongEm: but.measureText(chuanHoa(chu)).width / 200 + phongKhac[phong].themNet,
    hoaEm: but.measureText("H").actualBoundingBoxAscent / 200 || 0.7,
  };
}

export type VungCuaMon = { rongMm: number; caoMm: number; hoaToiThieuMm?: number; phong: PhongKhac[] };

export function xemVuaMon(chu: string, vung: VungCuaMon): { phong: PhongKhac; vua: KetQuaVua } {
  const gon = chuanHoa(chu);
  return chonPhong(vung.phong, (p) =>
    xemVua(gon ? doChu(gon, p) : { rongEm: 0, hoaEm: 0.7 }, {
      rongMm: vung.rongMm,
      caoMm: vung.caoMm,
      capToiThieuMm: Math.max(phongKhac[p].hoaMm, vung.hoaToiThieuMm ?? 0),
    }),
  );
}
