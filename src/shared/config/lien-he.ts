/**
 * Link liên hệ của shop. Chưa có link thì để null: web vẫn soạn và chép lời nhắn, nút ghi "đang cập nhật".
 * nhanSan: kênh cho điền sẵn nội dung qua link. Zalo và Instagram không cho, nên khách dán vào.
 */
export type Kenh = "zalo" | "messenger" | "instagram" | "telegram";

export const lienHe: Record<Kenh, { ten: string; link: string | null; nhanSan: boolean }> = {
  zalo: { ten: "Zalo", link: null, nhanSan: false },
  messenger: { ten: "Messenger", link: null, nhanSan: true },
  instagram: { ten: "Instagram", link: null, nhanSan: false },
  telegram: { ten: "Telegram", link: null, nhanSan: true },
};

export const DS_KENH = Object.keys(lienHe) as Kenh[];
