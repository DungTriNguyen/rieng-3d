/** Các kênh nhắn shop. Không dùng Zod ở đây, vì tệp này chạy cả trên trình duyệt. */
export const DS_KENH = ["zalo", "messenger", "instagram", "telegram"] as const;
export type Kenh = (typeof DS_KENH)[number];
export type LinkKenh = Record<Kenh, string | null>;

export const TEN_KENH: Record<Kenh, string> = {
  zalo: "Zalo",
  messenger: "Messenger",
  instagram: "Instagram",
  telegram: "Telegram",
};

/** Kênh cho điền sẵn nội dung qua link. Zalo và Instagram không cho, nên khách dán vào. */
const NHAN_SAN: readonly Kenh[] = ["messenger", "telegram"];

/** Danh sách nhóm có thể dài hàng nghìn ký tự, nhét vào link thì kênh chat từ chối. Dài quá thì chép rồi dán. */
const LINK_DAI_NHAT = 2000;

export const dienSan = (k: Kenh, loi: string): boolean =>
  NHAN_SAN.includes(k) && encodeURIComponent(loi).length <= LINK_DAI_NHAT;

export const linkNhan = (k: Kenh, link: string, loi: string): string =>
  dienSan(k, loi) ? `${link}${link.includes("?") ? "&" : "?"}text=${encodeURIComponent(loi)}` : link;

/** Kênh hiện cho khách. Chưa có link nào thì hiện đủ, có rồi thì bỏ kênh shop không dùng. */
export function kenhHien(link: LinkKenh): Kenh[] {
  const co = DS_KENH.filter((k) => link[k]);
  return co.length ? co : [...DS_KENH];
}
