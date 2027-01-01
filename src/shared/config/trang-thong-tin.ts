import type { NgonNgu } from "@/domain/ngon-ngu";

/**
 * Các trang thông tin: tên trên menu và phần SEO. Thực đơn, chân trang, sitemap cùng đọc ở đây.
 * Sửa nội dung trang nào thì sửa capNhat của trang đó, vì sitemap báo ngày này cho Google.
 * camKet: trang có nêu điều khoản của shop, chỉ lên Google khi chủ shop đã chốt dieu-khoan.json.
 */
export const trangThongTin = {
  "cach-dat": {
    ten: "Cách đặt",
    camKet: true,
    seo: {
      tieuDe: "Cách đặt đồ in 3D theo yêu cầu",
      moTa: "Từ lúc nhắn shop tới lúc nhận món: các bước, số ngày làm từng món, giá, tiền cọc và những gì cần gửi để shop trả lời được ngay.",
    },
    anhChiaSe: "lam-rieng",
    capNhat: "2026-12-30",
  },
  "lam-rieng": {
    ten: "Làm riêng",
    camKet: true,
    seo: {
      tieuDe: "In 3D theo yêu cầu, theo số đo",
      moTa: "In 3D theo yêu cầu từ ảnh, hình phác tay, số đo hoặc tệp STL. Phí dựng hình báo trước, bạn duyệt hình rồi mới in, nhận từ một cái.",
    },
    anhChiaSe: "lam-rieng",
    capNhat: "2026-12-30",
  },
  "dat-nhom": {
    ten: "Đặt nhóm",
    camKet: true,
    seo: {
      tieuDe: "Móc khóa theo yêu cầu, đặt cho nhóm",
      moTa: "Làm móc khóa theo yêu cầu cho cả nhóm, mỗi người một tên đủ dấu. Dán danh sách từ Excel hay Zalo, chọn màu từng người, xem trước rồi nhắn shop.",
    },
    anhChiaSe: "mon-moc-khoa-ten",
    capNhat: "2027-01-01",
  },
  "mau-nhua": {
    ten: "Màu nhựa",
    camKet: false,
    seo: {
      tieuDe: "Nhựa PLA, PETG và màu nhựa in 3D",
      moTa: "Nhựa PLA và nhựa PETG khác nhau chỗ nào, loại nào hợp để bàn, loại nào hợp móc khóa. Xem các màu trên cùng một món và vân lớp in khi nhìn gần.",
    },
    anhChiaSe: "lam-rieng",
    capNhat: "2026-12-30",
  },
  "hoi-dap": {
    ten: "Hỏi đáp",
    camKet: true,
    seo: {
      tieuDe: "Hỏi đáp khi đặt đồ in 3D",
      moTa: "Tên có dấu in được không, bao lâu thì xong, nhựa PLA và PETG khác nhau chỗ nào, món bị lỗi thì sao. Câu trả lời ngắn, nói thẳng cả điểm yếu.",
    },
    anhChiaSe: "lam-rieng",
    capNhat: "2026-12-29",
  },
  "lien-he": {
    ten: "Liên hệ",
    camKet: false,
    seo: {
      tieuDe: "Liên hệ đặt đồ in 3D",
      moTa: "Nhắn shop qua Zalo, Messenger, Instagram hoặc Telegram để hỏi món, đặt nhiều cái, làm riêng hoặc báo lỗi. Có sẵn mẫu tin cho từng việc.",
    },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-01",
  },
  "nguon-mau": {
    ten: "Nguồn mẫu và ảnh",
    camKet: false,
    seo: {
      tieuDe: "Nguồn mẫu in 3D và ảnh",
      moTa: "Món trên web do shop tự vẽ. Trang này ghi người chụp và link gốc của từng ảnh minh họa đang dùng. Người chụp cần sửa gì thì nhắn shop.",
    },
    anhChiaSe: "trang-chu",
    capNhat: "2027-01-01",
  },
} as const;

type ChuTrangTin = Record<keyof typeof trangThongTin, { ten: string; seo: { tieuDe: string; moTa: string } }>;

const tiengAnh: ChuTrangTin = {
  "cach-dat": {
    ten: "How to order",
    seo: {
      tieuDe: "How to order a custom 3D print",
      moTa: "From first message to delivery: the steps, how many days each item takes, prices, the deposit, and what to send so we can answer right away.",
    },
  },
  "lam-rieng": {
    ten: "Custom orders",
    seo: {
      tieuDe: "Custom 3D printing in Vietnam",
      moTa: "Custom 3D printing from a photo, a sketch, measurements or an STL file. Modelling fee quoted first, a drawing to approve before printing, one piece is fine.",
    },
  },
  "dat-nhom": {
    ten: "Group orders",
    seo: {
      tieuDe: "Custom keychains for groups",
      moTa: "Custom name keychains for a whole group, accents included. Paste the list from Excel or a chat, pick a colour for each person, check it and message us.",
    },
  },
  "mau-nhua": {
    ten: "Colours",
    seo: {
      tieuDe: "PLA, PETG and 3D print colours",
      moTa: "How PLA and PETG differ, which one suits a desk and which one suits a keychain. See the colours on the same item and what print layers look like up close.",
    },
  },
  "hoi-dap": {
    ten: "FAQ",
    seo: {
      tieuDe: "FAQ about custom 3D prints",
      moTa: "Can you print Vietnamese accents, how long does it take, how do PLA and PETG differ, what if it breaks. Short answers, including the weak points.",
    },
  },
  "lien-he": {
    ten: "Contact",
    seo: {
      tieuDe: "Contact us to order a 3D print",
      moTa: "Message us on Zalo, Messenger, Instagram or Telegram about an item, a larger order, a custom piece or a problem. We have a message ready for each.",
    },
  },
  "nguon-mau": {
    ten: "Design and photo credits",
    seo: {
      tieuDe: "Credits for 3D designs and photos",
      moTa: "We design the items ourselves. This page lists the photographer and original link for every illustration photo we use. Photographers can ask for changes.",
    },
  },
};

/** Tên và phần SEO của một trang theo ngôn ngữ. */
export const chuTrangTin = (trang: TrangThongTin, nn: NgonNgu): ChuTrangTin[TrangThongTin] =>
  nn === "en" ? tiengAnh[trang] : trangThongTin[trang];

export type TrangThongTin = keyof typeof trangThongTin;
export const DS_TRANG = Object.keys(trangThongTin) as TrangThongTin[];
/** Thứ tự trên thực đơn và chân trang. Trang ghi công có link riêng ở cuối chân trang. */
export const TRANG_MENU = DS_TRANG.filter((t) => t !== "nguon-mau");
