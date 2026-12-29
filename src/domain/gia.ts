import type { KieuKhac } from "./mon";
import type { NgonNgu } from "./ngon-ngu";

export type LuaChon = { chu: string; kieu: KieuKhac; mau: string; soLuong: number };

export const SO_LUONG_TOI_DA = 99;

export function dinhDangTien(dong: number, nn: NgonNgu): string {
  const nhom = (dau: string) => dong.toString().replace(/\B(?=(\d{3})+(?!\d))/g, dau);
  return nn === "en" ? `${nhom(",")} VND` : `${nhom(".")}đ`;
}

/** Món có giá đổi theo cỡ thì ghi "từ" trước con số. */
export function ghiGia(dong: number, giaTu: boolean, nn: NgonNgu): string {
  return `${giaTu ? (nn === "en" ? "from " : "từ ") : ""}${dinhDangTien(dong, nn)}`;
}

export function kepSoLuong(n: number): number {
  return Number.isFinite(n) ? Math.min(SO_LUONG_TOI_DA, Math.max(1, Math.trunc(n))) : 1;
}

export function donGia(mon: { gia: number; kieu: { id: KieuKhac; cong: number }[] }, kieu: KieuKhac): number {
  return mon.gia + (mon.kieu.find((k) => k.id === kieu)?.cong ?? 0);
}

export function tamTinh(mon: { gia: number; kieu: { id: KieuKhac; cong: number }[] }, chon: LuaChon): number {
  return donGia(mon, chon.kieu) * kepSoLuong(chon.soLuong);
}

export const hienGia = (mon: { gia: number; giaTu: boolean }, nn: NgonNgu): string => ghiGia(mon.gia, mon.giaTu, nn);

export function hienSoNgay([it, nhieu]: readonly [number, number], nn: NgonNgu): string {
  if (nn === "en") return it === nhieu ? `${it} day${it > 1 ? "s" : ""}` : `${it} to ${nhieu} days`;
  return it === nhieu ? `${it} ngày` : `${it} đến ${nhieu} ngày`;
}
