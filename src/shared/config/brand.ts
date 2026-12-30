import brand from "@brand/brand.json";

/** Nơi duy nhất trong code đọc brand/brand.json. Đổi thương hiệu thì sửa ở brand/, không sửa từng trang. */
export const thuongHieu = {
  ten: brand.name,
  cauHieu: brand.tagline,
  /** Tên là chữ thường gặp nên tiêu đề trang chủ và ảnh chia sẻ luôn ghi kèm ngành hàng. */
  nganhHang: { vi: "đồ in 3D theo yêu cầu", en: "custom 3D printing" },
} as const;

/** Màu thanh trình duyệt trên điện thoại, bằng nền của giao diện đang dùng. */
export const mauTrinhDuyet = { toi: brand.themes.toi.tokens.nen, sang: brand.themes.sang.tokens.nen } as const;

const { large, small } = brand.fonts.engraving;

/**
 * Kiểu chữ để in: độ rộng, độ dày, và chữ hoa thấp nhất bao nhiêu mm thì còn in được. Cùng phông Archivo.
 * rong ghi bằng từ khóa vì canvas không nhận phần trăm: expanded là 125%, normal là 100%.
 */
export const phongKhac = {
  lon: { bien: "--f-d", rong: "expanded", dam: large.weight, themNet: large.addStrokeEm, hoaMm: large.minCapHeightMm },
  nho: { bien: "--f-b", rong: "normal", dam: small.weight, themNet: small.addStrokeEm, hoaMm: small.minCapHeightMm },
} as const;
