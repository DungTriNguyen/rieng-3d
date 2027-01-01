import type { TepSua } from "@/domain/tep-sua";
import type { Kenh } from "@/domain/kenh";
import type { TinhTrang } from "../chung/tinh-trang";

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
  "cua-hang": { de: "Liên hệ và người bán", chu: "Zalo, Messenger, Instagram, Telegram, tên, địa chỉ, mã số thuế" },
};

export const chuChung = {
  ten: "Quản trị",
  xemWeb: "Xem web",
  veDau: "Về trang đầu",
  daSua: "Đã sửa, khách chưa thấy",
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
