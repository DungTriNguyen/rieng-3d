import type { TepSua } from "@/domain/tep-sua";
import type { Kenh } from "@/domain/kenh";
import type { TrangThaiMon } from "@/domain/mon";
import type { TinhTrang } from "../chung/tinh-trang";
import type { O } from "./dieu-khoan";

/** Câu chữ của trang quản trị. Chỉ chủ shop đọc nên chỉ có tiếng Việt. */
const VN = { timeZone: "Asia/Ho_Chi_Minh" } as const;
const gio = new Intl.DateTimeFormat("vi-VN", { ...VN, hour: "2-digit", minute: "2-digit" });
const ngay = new Intl.DateTimeFormat("vi-VN", { ...VN, day: "numeric", month: "numeric", year: "numeric" });
const docGio = (luc: string): string => `${gio.format(new Date(luc))} ngày ${ngay.format(new Date(luc))}`;

type KhoiTinhTrang = { de: string; chu: string; nut?: string };

const CHUA_TOI = {
  "chua-dat": "Bản này đã lưu, nhưng chưa nối lệnh dựng lại web. Làm bước 4 và 5 trong docs/quan-tri.md rồi bấm lại.",
  loi: "Bản này đã lưu, nhưng Cloudflare không nhận lệnh dựng lại. Chờ một phút rồi bấm lại.",
  lau: "Đã quá 10 phút. Bấm để dựng lại. Vẫn không được thì xem nhật ký build của web khách trên Cloudflare.",
} as const;

export function chuTinhTrang(t: TinhTrang): KhoiTinhTrang {
  switch (t.kieu) {
    case "da-sua":
      return {
        de: `${t.soMuc} mục đã sửa, khách chưa thấy`,
        chu: "Web dựng lại mất khoảng 1 đến 2 phút, trong lúc đó khách vẫn xem bản cũ.",
        nut: "Đưa lên web",
      };
    case "dang-dung":
      return {
        de: "Web đang dựng lại",
        chu: `Khoảng 1 đến 2 phút nữa khách thấy bản số ${t.ban}. Đóng trang này cũng được.`,
      };
    case "chua-toi":
      return { de: `Web chưa nhận bản số ${t.ban}`, chu: CHUA_TOI[t.vi], nut: "Dựng lại web" };
    case "khop":
      return { de: "Khách đang thấy bản mới nhất", chu: `Bản số ${t.ban}, đưa lên lúc ${docGio(t.luc)}.` };
    case "khong-biet":
      return {
        de: "Không hỏi được web khách",
        chu: `Bản số ${t.ban} đã lưu. Mở web để xem khách đang thấy gì.`,
        nut: "Dựng lại web",
      };
    case "chua-sua":
      return { de: "Chưa sửa gì", chu: "Web đang dùng nội dung có sẵn. Chọn một mục bên dưới để sửa." };
  }
}

export const CHU_MUC: Record<TepSua, { de: string; chu: string }> = {
  "mon-sua": {
    de: "Món và ảnh",
    chu: "Ảnh chụp theo màu, giá, số ngày, chữ tiếng Việt và tiếng Anh, ẩn hoặc hiện món",
  },
  "mau-het": { de: "Màu nhựa còn hàng", chu: "Cuộn nào hết thì tắt đi, web ẩn màu đó" },
  "gia-nhom": { de: "Giá đặt nhóm", chu: "Giá một cái khi đặt từ 10, 30, 50, 100 cái" },
  "dieu-khoan": { de: "Điều khoản", chu: "Tiền cọc, số lần sửa hình, ngày giao, hạn báo lỗi, sai số" },
  "cua-hang": { de: "Liên hệ và người bán", chu: "Zalo, Messenger, Instagram, Telegram, tên, địa chỉ, mã số thuế" },
};

export const chuChung = {
  ten: "Quản trị",
  xemWeb: "Xem web",
  veDau: "Về trang đầu",
  daSua: "Đã sửa, khách chưa thấy",
  chuaLuuMuc: "Có chỗ sửa chưa lưu, chưa đưa lên web được",
  dangTai: "Đang tải",
  taiLai: "Tải lại",
  dangDua: "Đang đưa lên",
  luu: "Lưu",
  dangLuu: "Đang lưu",
  daLuu: "Đã lưu. Khách chưa thấy cho tới khi bạn đưa lên web.",
  toiDuaLen: "Đưa lên web",
  chuaLuu: "Có chỗ sửa chưa lưu",
  coLoi: "Có ô chưa đúng, xem dòng chữ đỏ.",
  moThu: "Mở thử",
  doan: (so: number, chu: string) => `Đoạn ${so}: ${chu}`,
  matMang: "Không gọi được máy chủ. Kiểm tra mạng rồi thử lại, chữ bạn vừa gõ vẫn còn.",
  hetPhien:
    "Hết phiên đăng nhập. Mở trang quản trị ở thẻ mới để đăng nhập lại, rồi quay về đây bấm lại. Chữ bạn vừa gõ vẫn còn.",
} as const;

export const chuCuaHang = {
  lienHe: {
    de: "Khách nhắn shop ở đâu",
    chu: "Để trống kênh không dùng, web sẽ ẩn kênh đó. Khi chưa có kênh nào, web vẫn hiện đủ bốn kênh để khách chép lời nhắn.",
  },
  goiY: {
    zalo: "Gõ số điện thoại Zalo, hoặc dán link Zalo OA",
    messenger: "Gõ tên trang Facebook, hoặc dán link m.me",
    instagram: "Gõ tên tài khoản, hoặc dán link",
    telegram: "Gõ tên tài khoản, hoặc dán link t.me",
  } satisfies Record<Kenh, string>,
  nguoiBan: {
    de: "Người bán",
    chu: "Hiện ở chân trang và trang Liên hệ, ai cũng đọc được. Ô để trống thì web ghi “Đang cập nhật”.",
  },
  ten: { nhan: "Tên người bán hoặc hộ kinh doanh", goiY: "Ghi đúng như trên giấy đăng ký, nếu có" },
  diaChi: { nhan: "Địa chỉ", goiY: "Số nhà, phường xã, tỉnh thành" },
  maSoThue: { nhan: "Mã số thuế", goiY: "10 số, 12 số, hoặc 10 số kèm 3 số chi nhánh" },
} as const;

export const chuMonSua = {
  veDau: "Về danh sách món",
  trangThai: {
    "nhan-dat": { ten: "Đang nhận đặt", chu: "Khách xem và nhắn đặt được" },
    "sap-co": { ten: "Sắp có", chu: "Khách xem được, chưa đặt được, giá ghi là dự kiến" },
    an: {
      ten: "Đang ẩn",
      chu: "Không có trong danh sách nào. Ai còn giữ link thì vẫn mở được, trang ghi là tạm ngưng",
    },
  } satisfies Record<TrangThaiMon, { ten: string; chu: string }>,
  coAnh: (so: number, tong: number) => (so ? `${so} trên ${tong} màu có ảnh chụp` : "Chưa có ảnh chụp"),
  bay: {
    de: "Bày trên web",
    chu: "Nhóm món nào còn dưới 3 món nhận đặt thì trang nhóm đó tự ẩn.",
  },
  anh: {
    de: "Ảnh chụp món",
    chu: "Khách chọn màu nào thì web hiện ảnh màu đó. Chụp ngang, nền sáng, món nằm giữa và chừa khoảng trống quanh món, vì có chỗ web cắt ảnh thành hình vuông. Chọn được nhiều ảnh một lúc.",
    chuaCo: "Chưa có ảnh",
    so: (so: number) => `${so} ảnh`,
    dangTai: (so: number) => `Đang tải ${so} ảnh`,
    them: "Thêm ảnh",
    chinh: "Ảnh chính",
    lenDau: "Lên đầu",
    bo: "Bỏ",
    ta: (so: number, mau: string) => `ảnh ${so} màu ${mau}`,
  },
  khongDoc: (tep: string) => `${tep}: máy này không mở được tệp. Lưu ảnh thành JPG rồi chọn lại.`,
  anhNho: (tep: string, rong: number, cao: number, can: number) =>
    `${tep}: ảnh ${rong} × ${cao} hơi nhỏ, lên web sẽ nhòe. Cần cạnh ngắn từ ${can} điểm ảnh.`,
  that: {
    nhan: "Món này đã in thử",
    chu: "Bật lên thì web bỏ hết ảnh minh họa, thôi ghi giá dự kiến, và cho món này lên Google. Cần ít nhất một ảnh chụp. Màu chưa chụp thì web hiện ảnh màu gần nhất và ghi rõ đó là ảnh màu nào.",
    ngay: "Ngày in thử",
    ngayGoiY: "Chỉ để shop nhớ, web không hiện",
  },
  gia: {
    de: "Giá và số ngày làm",
    le: "Giá một cái",
    leGoiY: "Gõ như 45.000 hoặc 45k",
    leTu: "Web ghi chữ “từ” trước giá, vì giá đổi theo độ dài tên",
    cong: { chim: "Thêm khi khắc chìm", noi: "Thêm khi khắc nổi", "dung-khoi": "Thêm khi dựng khối" },
    congGoiY: "Để trống là không cộng",
    nhanhNhat: "Làm nhanh nhất",
    lauNhat: "Làm lâu nhất",
    ngay: "ngày",
  },
  chu: {
    de: "Chữ trên web",
    chu: "Mỗi ô tiếng Việt có ô tiếng Anh đi kèm. Sửa câu tiếng Việt thì xem lại câu tiếng Anh.",
    vi: "tiếng Việt",
    en: "tiếng Anh",
    xemLaiEn: "Câu tiếng Việt vừa đổi, xem lại câu này.",
    nhieuDoan: "Xuống dòng là sang đoạn mới",
    o: {
      ten: "Tên món",
      cauTa: "Câu tả ngắn dưới tên",
      moTa: "Mô tả",
      kichThuoc: "Kích thước",
      nhua: "Loại nhựa",
      deLamGi: "Để làm gì",
      cachLam: "Làm ra sao",
      luuY: "Cần biết trước",
      "seo.tieuDe": "Tiêu đề",
      "seo.moTa": "Mô tả",
    },
  },
  google: {
    de: "Khi hiện trên Google",
    chu: "Hai câu này hiện ở kết quả tìm kiếm và khi gửi link qua Zalo, Facebook.",
    dem: (so: number, [it, nhieu]: readonly [number, number]) => `${so} ký tự, cần từ ${it} đến ${nhieu}`,
  },
} as const;

export const chuMauHet = {
  de: "Đang có những màu nào",
  chu: "Tắt một màu thì khách không chọn được màu đó ở mọi món nữa. Link khách đã gửi bạn từ trước vẫn hiện đúng màu cũ, kèm dòng báo tạm hết.",
  con: "Còn hàng",
  het: "Hết, web đang ẩn",
  moDau: (mau: string, so: number) =>
    so > 1
      ? `Khách chưa chọn màu thì web mở ra bằng màu ${mau}, là màu còn hàng đầu tiên trong danh sách.`
      : `Chỉ còn màu ${mau}, cả web sẽ theo màu này.`,
  hetSach: "Phải còn ít nhất một màu thì mới lưu được.",
} as const;

export const chuGiaNhom = {
  chu: "Giá của một cái, chưa gồm phí giao. Kiểu chữ có cộng thêm tiền thì web tự cộng vào. Ô nào để trống thì bảng giá trên web để trống ô đó, và web tạm tính theo mốc nhỏ hơn.",
  giaLe: (gia: string) => `Giá lẻ đang là ${gia}`,
  tu: (moc: number) => `Từ ${moc} cái`,
  trong: "Chưa có giá",
  viDu: "Gõ như 45.000 hoặc 45k",
  caDot: (moc: number, tien: string, re: number) =>
    re > 0 ? `${moc} cái là ${tien}, rẻ hơn ${re}%` : `${moc} cái là ${tien}`,
} as const;

export const chuDieuKhoan = {
  chu: "Sửa ở đây thì mọi trang có nhắc tới con số đó đổi theo: Chính sách, Hỏi đáp, Cách đặt, Đặt nhóm, Làm riêng và trang món.",
  phan: { datHang: "Đặt cọc và duyệt hình", giaoHang: "Giao hàng", loi: "Lỗi và sai số", may: "Máy in" },
  o: {
    datCocPhanTram: { nhan: "Tiền cọc", donVi: "%", goiY: "Tính trên giá món có tên riêng, thu trước khi in" },
    suaHinhLan: { nhan: "Sửa hình không tính thêm tiền", donVi: "lần", goiY: "Hình duyệt gửi khách trước khi in" },
    "giaoHangNgay.0": { nhan: "Giao nhanh nhất", donVi: "ngày", goiY: "Tính từ lúc món làm xong" },
    "giaoHangNgay.1": { nhan: "Giao chậm nhất", donVi: "ngày", goiY: "Bằng ô trên thì web ghi một con số" },
    baoLoiNgay: {
      nhan: "Hạn báo lỗi",
      donVi: "ngày",
      goiY: "Tính từ lúc nhận. Quá hạn này web cũng hứa xóa ảnh và danh sách tên",
    },
    saiSoMm: { nhan: "Sai số món làm theo số đo", donVi: "mm", goiY: "Lệch quá mức này thì shop làm lại" },
    canhDaiNhatMm: { nhan: "Cạnh dài nhất in liền", donVi: "cm", goiY: "Dài hơn thì web báo khách là phải ghép" },
  } satisfies Record<O, { nhan: string; donVi: string; goiY: string }>,
  chot: {
    de: "Chốt với khách",
    nhan: "Tôi đã chốt các con số này",
    chu: "Chưa chốt thì trang Chính sách ghi rõ là bản nháp, và các trang có lời hứa với khách không lên Google.",
  },
} as const;
