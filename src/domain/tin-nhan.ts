import { chuanHoa } from "./chu-khac";
import { ghiGia, tamTinh, type LuaChon } from "./gia";
import { ngayDu } from "./lich";
import { maDoiChieu } from "./ma-doi-chieu";
import type { KieuKhac } from "./mon";
import type { NgonNgu } from "./ngon-ngu";

export const TEN_KIEU: Record<NgonNgu, Record<KieuKhac, string>> = {
  vi: { chim: "Khắc chìm", noi: "Khắc nổi", "dung-khoi": "Dựng khối" },
  en: { chim: "Engraved", noi: "Raised", "dung-khoi": "Solid letters" },
};

export const CO_SAN = ["anh", "phac-tay", "tep-3d", "chua-co"] as const;
export type CoSan = (typeof CO_SAN)[number];

const CAU = {
  vi: {
    datMot: "Chào shop, mình muốn đặt:",
    chu: "Chữ cần in",
    guiSau: "mình gửi sau",
    kieu: "Kiểu",
    mau: "Màu",
    soLuong: "Số lượng",
    tamTinh: "Tạm tính",
    chuaGiao: "chưa gồm phí giao",
    baoGia: "Giá đổi theo chữ, nhờ shop báo giá chốt.",
    ma: "Mã đối chiếu",
    xemLai: "Xem lại",
    duyet: "Nhờ shop gửi hình duyệt trước khi in.",
    hoi: (mon: string) => `Chào shop, khi nào ${mon} nhận đặt thì báo mình nhé.`,
    rieng: "Chào shop, mình muốn làm riêng một món.",
    mon: "Món",
    co: "Cỡ chừng",
    ngay: "Cần trước ngày",
    coSan: {
      anh: "Mình gửi ảnh mẫu bên dưới.",
      "phac-tay": "Mình gửi hình phác tay bên dưới.",
      "tep-3d": "Mình gửi tệp 3D bên dưới.",
      "chua-co": "Mình chưa có hình, nhờ shop gợi ý.",
    },
  },
  en: {
    datMot: "Hi, I would like to order:",
    chu: "Text to print",
    guiSau: "I will send it later",
    kieu: "Style",
    mau: "Colour",
    soLuong: "Quantity",
    tamTinh: "Estimate",
    chuaGiao: "delivery not included",
    baoGia: "The price depends on the text, please confirm the final price.",
    ma: "Reference code",
    xemLai: "Preview",
    duyet: "Please send me an approval image before printing.",
    hoi: (mon: string) => `Hi, please let me know when the ${mon} is open for orders.`,
    rieng: "Hi, I would like a custom item.",
    mon: "Item",
    co: "Approximate size",
    ngay: "Needed by",
    coSan: {
      anh: "I am sending a reference photo below.",
      "phac-tay": "I am sending a sketch below.",
      "tep-3d": "I am sending a 3D file below.",
      "chua-co": "I have no picture yet, please suggest something.",
    },
  },
} satisfies Record<NgonNgu, object>;

/** Lời mở đầu của nút nhắn tin chung, và hai việc hay nhắn nhất, để khách khỏi nghĩ mở lời ra sao. */
export const TIN_MO: Record<NgonNgu, { chung: string; nhieu: string; loi: string }> = {
  vi: {
    chung: "Chào shop, mình muốn hỏi về ",
    nhieu: "Chào shop, mình muốn đặt nhiều món giống nhau.\nMón: \nSố lượng: \nChữ trên từng món: \nCần trước ngày: ",
    loi: "Chào shop, món mình nhận bị lỗi.\nMã đối chiếu: \nNgày nhận: \nLỗi ở chỗ: \n\nMình gửi ảnh bên dưới.",
  },
  en: {
    chung: "Hi, I have a question about ",
    nhieu: "Hi, I would like to order several of the same item.\nItem: \nQuantity: \nText on each one: \nNeeded by: ",
    loi: "Hi, there is a problem with the item I received.\nReference code: \nDate received: \nWhat is wrong: \n\nPhotos below.",
  },
};

type MonGon = { ma: string; ten: string; gia: number; giaTu: boolean; kieu: { id: KieuKhac; cong: number }[] };

/** Lời nhắn web soạn sẵn cho khách. Zalo không điền sẵn được nên khách sẽ dán vào. */
export function soanTinDat(mon: MonGon, tenMau: string, chon: LuaChon, link: string, nn: NgonNgu): string {
  const c = CAU[nn];
  return [
    c.datMot,
    `${mon.ten} (${mon.ma})`,
    `${c.chu}: ${chuanHoa(chon.chu) || c.guiSau}`,
    `${c.kieu}: ${TEN_KIEU[nn][chon.kieu]}. ${c.mau}: ${tenMau}. ${c.soLuong}: ${chon.soLuong}`,
    `${c.tamTinh}: ${ghiGia(tamTinh(mon, chon), mon.giaTu, nn)}, ${c.chuaGiao}`,
    ...(mon.giaTu ? [c.baoGia] : []),
    `${c.ma}: ${maDoiChieu(mon.ma, chon)}`,
    `${c.xemLai}: ${link}`,
    "",
    c.duyet,
  ].join("\n");
}

export const soanTinHoi = (mon: { ma: string; ten: string }, nn: NgonNgu): string =>
  CAU[nn].hoi(`${mon.ten} (${mon.ma})`);

export type YeuCauRieng = {
  mon: string;
  chu: string;
  co: string;
  soLuong: string;
  ngay: string;
  /** null là khách chưa chọn, khi đó lời nhắn không nhắc tới ảnh. */
  coSan: CoSan | null;
};

/** Ô nào khách bỏ trống thì không ghi dòng đó, để lời nhắn không thành tờ khai. */
export function soanTinRieng(y: YeuCauRieng, nn: NgonNgu): string {
  const c = CAU[nn];
  const dong: [string, string][] = [
    [c.mon, y.mon.trim()],
    [c.chu, chuanHoa(y.chu)],
    [c.co, y.co.trim()],
    [c.soLuong, y.soLuong.trim()],
    [c.ngay, /^\d{4}-\d{2}-\d{2}$/.test(y.ngay) ? ngayDu(y.ngay, nn) : ""],
  ];
  return [
    c.rieng,
    ...dong.filter(([, x]) => x).map(([ten, x]) => `${ten}: ${x}`),
    ...(y.coSan ? ["", c.coSan[y.coSan]] : []),
  ].join("\n");
}
