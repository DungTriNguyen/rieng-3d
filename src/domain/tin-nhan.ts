import { chuanHoa } from "./chu-khac";
import { ghiGia, tamTinh, type LuaChon } from "./gia";
import { maDoiChieu } from "./ma-doi-chieu";
import type { KieuKhac } from "./mon";
import type { NgonNgu } from "./ngon-ngu";

export const TEN_KIEU: Record<NgonNgu, Record<KieuKhac, string>> = {
  vi: { chim: "Khắc chìm", noi: "Khắc nổi", "dung-khoi": "Dựng khối" },
  en: { chim: "Engraved", noi: "Raised", "dung-khoi": "Solid letters" },
};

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
  },
} satisfies Record<NgonNgu, object>;

/** Lời mở đầu của nút nhắn tin chung, và tin báo lỗi, để khách khỏi nghĩ mở lời ra sao. */
export const TIN_MO: Record<NgonNgu, { chung: string; loi: string }> = {
  vi: {
    chung: "Chào shop, mình muốn hỏi về ",
    loi: "Chào shop, món mình nhận bị lỗi.\nMã đối chiếu: \nNgày nhận: \nLỗi ở chỗ: \n\nMình gửi ảnh bên dưới.",
  },
  en: {
    chung: "Hi, I have a question about ",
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
