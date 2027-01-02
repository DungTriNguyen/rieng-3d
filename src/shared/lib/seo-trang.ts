import { trangCamKetLenGoogle, trangChungLenGoogle } from "@/domain/len-google";
import type { MonDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { chuTheo } from "@/shared/config/chu-theo";
import { chuTrangTin, trangThongTin, type TrangThongTin } from "@/shared/config/trang-thong-tin";
import { pageMetadata } from "./seo";

type Kho = { dsMon(): Promise<Pick<MonDayDu, "demo" | "trangThai">[]>; dieuKhoan(): Promise<{ demo: boolean }> };

/** Thẻ robots của trang và sitemap cùng hỏi hàm này. */
export async function trangLenGoogle(trang: TrangThongTin, kho: Kho): Promise<boolean> {
  const mon = await kho.dsMon();
  return trangThongTin[trang].camKet ? trangCamKetLenGoogle(mon, await kho.dieuKhoan()) : trangChungLenGoogle(mon);
}

/** SEO của các trang thông tin, chữ nằm ở shared/config/trang-thong-tin.ts. */
export async function seoTrang(trang: TrangThongTin, kho: Kho, nn: NgonNgu) {
  const { anhChiaSe } = trangThongTin[trang];
  return pageMetadata({
    nn,
    duong: `/${trang}`,
    ...chuTrangTin(trang, nn).seo,
    anhChiaSe,
    lenGoogle: await trangLenGoogle(trang, kho),
  });
}

export const buocTrang = (trang: TrangThongTin, nn: NgonNgu) => [
  { ten: chuTheo(nn).chung.trangChu, href: "/" },
  { ten: chuTrangTin(trang, nn).ten, href: `/${trang}` },
];
