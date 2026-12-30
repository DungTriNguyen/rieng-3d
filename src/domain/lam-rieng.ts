import { chuanHoa } from "./chu-khac";
import { ngayDu } from "./lich";
import type { NgonNgu } from "./ngon-ngu";

export const CO_SAN = ["anh", "phac-tay", "tep-3d", "chua-co"] as const;
export type CoSan = (typeof CO_SAN)[number];
export const CANH = ["dai", "rong", "cao"] as const;
export type Canh = (typeof CANH)[number];
export const DON_VI = ["cm", "mm"] as const;
export type DonVi = (typeof DON_VI)[number];
export const NOI_DE = ["trong-nha", "ngoai-troi", "gan-nuoc", "gan-nong"] as const;
export type NoiDe = (typeof NOI_DE)[number];
export const CHIU_LUC = ["khong", "nhe", "nang"] as const;
export type ChiuLuc = (typeof CHIU_LUC)[number];

export type YeuCauRieng = {
  mon: string;
  chu: string;
  /** Khách gõ sao giữ vậy, "12,5" hay "12.5" đều được. */
  dai: string;
  rong: string;
  cao: string;
  donVi: DonVi;
  /** null là khách chưa chọn, khi đó lời nhắn không nhắc tới. */
  noiDe: NoiDe | null;
  chiuLuc: ChiuLuc | null;
  soLuong: string;
  ngay: string;
  tamGia: string;
  coSan: CoSan | null;
};

/** null là không đọc ra số đo dùng được. Không đoán hộ khách. */
export function docSo(chu: string): number | null {
  const x = chu.trim().replace(",", ".");
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(x)) return null;
  return Number(x) > 0 ? Number(x) : null;
}

export type XetRieng = {
  /** Cạnh gõ sai, chưa cho gửi. */
  saiCanh: Canh[];
  /** Lý do shop không nhận, chưa cho gửi. */
  tuChoi: ("nong" | "nang")[];
  /** Điều khách nên biết trước, vẫn gửi được. */
  luuY: ("ghep" | "petg")[];
};

export function xetRieng(y: YeuCauRieng, canhDaiNhatMm: number): XetRieng {
  const he = y.donVi === "cm" ? 10 : 1;
  const dien = CANH.filter((c) => y[c].trim());
  const saiCanh = dien.filter((c) => docSo(y[c]) === null);
  const quaKho = dien.some((c) => (docSo(y[c]) ?? 0) * he > canhDaiNhatMm);
  return {
    saiCanh,
    tuChoi: [
      ...(y.noiDe === "gan-nong" ? (["nong"] as const) : []),
      ...(y.chiuLuc === "nang" ? (["nang"] as const) : []),
    ],
    luuY: [
      ...(quaKho ? (["ghep"] as const) : []),
      ...(y.noiDe === "ngoai-troi" || y.noiDe === "gan-nuoc" ? (["petg"] as const) : []),
    ],
  };
}

const CAU = {
  vi: {
    mo: "Chào shop, mình muốn làm riêng một món.",
    mon: "Món",
    chu: "Chữ cần in",
    co: "Kích thước",
    canh: { dai: "dài", rong: "rộng", cao: "cao" },
    noiDe: "Nơi để",
    noi: {
      "trong-nha": "trong nhà",
      "ngoai-troi": "ngoài trời, có nắng",
      "gan-nuoc": "gần nước",
      "gan-nong": "gần chỗ nóng",
    },
    chiuLuc: "Chịu lực",
    luc: { khong: "không", nhe: "đỡ đồ nhẹ", nang: "đỡ đồ nặng" },
    soLuong: "Số lượng",
    ngay: "Cần trước ngày",
    tamGia: "Tầm giá",
    coSan: {
      anh: "Mình gửi ảnh mẫu bên dưới.",
      "phac-tay": "Mình gửi hình phác tay bên dưới.",
      "tep-3d": "Mình gửi tệp 3D bên dưới.",
      "chua-co": "Mình chưa có hình, nhờ shop gợi ý.",
    },
    ket: "Nhờ shop báo phí dựng hình và giá trước khi làm.",
  },
  en: {
    mo: "Hi, I would like a custom item.",
    mon: "Item",
    chu: "Text to print",
    co: "Size",
    canh: { dai: "length", rong: "width", cao: "height" },
    noiDe: "Where it goes",
    noi: {
      "trong-nha": "indoors",
      "ngoai-troi": "outdoors, in the sun",
      "gan-nuoc": "near water",
      "gan-nong": "near heat",
    },
    chiuLuc: "Load",
    luc: { khong: "none", nhe: "holds light things", nang: "holds heavy things" },
    soLuong: "Quantity",
    ngay: "Needed by",
    tamGia: "Budget",
    coSan: {
      anh: "I am sending a reference photo below.",
      "phac-tay": "I am sending a sketch below.",
      "tep-3d": "I am sending a 3D file below.",
      "chua-co": "I have no picture yet, please suggest something.",
    },
    ket: "Please quote the modelling fee and the price before you start.",
  },
} satisfies Record<NgonNgu, object>;

/** Ô nào khách bỏ trống thì không ghi dòng đó, để lời nhắn không thành tờ khai. */
export function soanTinRieng(y: YeuCauRieng, nn: NgonNgu): string {
  const c = CAU[nn];
  const co = CANH.filter((k) => y[k].trim()).map((k) => `${c.canh[k]} ${y[k].trim()} ${y.donVi}`);
  const dong: [string, string][] = [
    [c.mon, y.mon.trim()],
    [c.chu, chuanHoa(y.chu)],
    [c.co, co.join(", ")],
    [c.noiDe, y.noiDe ? c.noi[y.noiDe] : ""],
    [c.chiuLuc, y.chiuLuc ? c.luc[y.chiuLuc] : ""],
    [c.soLuong, y.soLuong.trim()],
    [c.ngay, /^\d{4}-\d{2}-\d{2}$/.test(y.ngay) ? ngayDu(y.ngay, nn) : ""],
    [c.tamGia, y.tamGia.trim()],
  ];
  return [
    c.mo,
    ...dong.filter(([, x]) => x).map(([ten, x]) => `${ten}: ${x}`),
    "",
    ...(y.coSan ? [c.coSan[y.coSan]] : []),
    c.ket,
  ].join("\n");
}
