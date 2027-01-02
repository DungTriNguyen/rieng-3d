import type { NgonNgu } from "@/domain/ngon-ngu";
import chinhSach from "@/content/chinh-sach.json";
import chuDe from "@/content/chu-de.json";
import cuaHang from "@/content/cua-hang.json";
import dieuKhoan from "@/content/dieu-khoan.json";
import giaNhom from "@/content/gia-nhom.json";
import hoiDap from "@/content/hoi-dap.json";
import mauHet from "@/content/mau-het.json";
import mauNhua from "@/content/mau-nhua.json";
import mon from "@/content/mon.json";
import monSua from "@/content/mon-sua.json";
import nguonAnh from "@/content/nguon-anh.json";
import anh from "@/content/anh.json";
import chinhSachEn from "@/content/en/chinh-sach.json";
import chuDeEn from "@/content/en/chu-de.json";
import hoiDapEn from "@/content/en/hoi-dap.json";
import mauNhuaEn from "@/content/en/mau-nhua.json";
import monEn from "@/content/en/mon.json";
import nguonAnhEn from "@/content/en/nguon-anh.json";
import { ghepBanDich } from "./ban-dich";

/** Mọi tệp trong content/, khóa là tên tệp. Trang quản trị thay vài tệp trong này rồi kiểm lại cả bộ. */
export const TEP_GOC = {
  "chinh-sach": chinhSach,
  "chu-de": chuDe,
  "cua-hang": cuaHang,
  "dieu-khoan": dieuKhoan,
  "gia-nhom": giaNhom,
  "hoi-dap": hoiDap,
  "mau-het": mauHet,
  "mau-nhua": mauNhua,
  mon,
  "mon-sua": monSua,
  "nguon-anh": nguonAnh,
  anh,
  "en/chinh-sach": chinhSachEn,
  "en/chu-de": chuDeEn,
  "en/hoi-dap": hoiDapEn,
  "en/mau-nhua": mauNhuaEn,
  "en/mon": monEn,
  "en/nguon-anh": nguonAnhEn,
};
export type BoTep = Record<keyof typeof TEP_GOC, unknown>;
type TepCoBanDich = keyof BoTep extends infer T ? (T extends `en/${infer G}` ? G : never) : never;

export type DuLieuTho = Record<
  | "mon"
  | "monSua"
  | "dip"
  | "mau"
  | "mauHet"
  | "anh"
  | "hoiDap"
  | "dieuKhoan"
  | "giaNhom"
  | "cuaHang"
  | "chinhSach"
  | "nguonAnh",
  unknown
>;

/** Câu hỏi đáp tìm bản dịch theo chính câu hỏi tiếng Việt, nên sửa câu hỏi thì phải xem lại bản dịch. */
export function duLieuTho(t: BoTep, nn: NgonNgu): DuLieuTho {
  const dich = (ten: string, tep: TepCoBanDich, khoa: string) =>
    nn === "vi" ? t[tep] : ghepBanDich(ten, t[tep] as unknown[], t[`en/${tep}`] as Record<string, unknown>, khoa);
  return {
    anh: t.anh,
    dieuKhoan: t["dieu-khoan"],
    giaNhom: t["gia-nhom"],
    cuaHang: t["cua-hang"],
    mauHet: t["mau-het"],
    mon: dich("món", "mon", "slug"),
    monSua: t["mon-sua"],
    dip: dich("dịp", "chu-de", "slug"),
    mau: dich("màu nhựa", "mau-nhua", "id"),
    hoiDap: dich("hỏi đáp", "hoi-dap", "hoi"),
    chinhSach: dich("chính sách", "chinh-sach", "slug"),
    nguonAnh: dich("nguồn ảnh", "nguon-anh", "link"),
  };
}
