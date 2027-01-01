import { chuanHoa, DAI_TOI_DA } from "./chu-khac";
import { kepSoLuong, type LuaChon } from "./gia";
import type { KieuKhac } from "./mon";

/** Lựa chọn của khách nằm trên link, web không lưu lên máy chủ. */
export function thamSo(chon: LuaChon): string {
  const p = new URLSearchParams();
  if (chuanHoa(chon.chu)) p.set("ten", chuanHoa(chon.chu));
  p.set("kieu", chon.kieu);
  p.set("mau", chon.mau);
  if (chon.soLuong > 1) p.set("sl", String(chon.soLuong));
  return p.toString();
}

export function linkXem(slug: string, chon: LuaChon): string {
  return `/xem/${slug}?${thamSo(chon)}`;
}

/** Đọc lựa chọn từ link. Link do người khác gửi nên giá trị lạ thì bỏ, lấy giá trị đầu của món. */
export function docThamSo(
  tim: string,
  mon: { kieu: { id: KieuKhac }[]; mau: { id: string }[] },
): {
  chon: LuaChon;
  coTen: boolean;
  /** Mã màu ghi trên link, kể cả khi món không có màu đó. */
  muonMau: string | null;
} {
  const p = new URLSearchParams(tim);
  const ten = chuanHoa((p.get("ten") ?? "").slice(0, DAI_TOI_DA * 2)).slice(0, DAI_TOI_DA);
  return {
    coTen: p.has("ten"),
    muonMau: p.get("mau"),
    chon: {
      chu: ten,
      kieu: mon.kieu.find((k) => k.id === p.get("kieu"))?.id ?? mon.kieu[0]!.id,
      mau: mon.mau.find((m) => m.id === p.get("mau"))?.id ?? mon.mau[0]!.id,
      soLuong: kepSoLuong(Number(p.get("sl") ?? 1)),
    },
  };
}
