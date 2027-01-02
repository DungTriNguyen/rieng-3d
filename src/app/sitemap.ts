import type { MetadataRoute } from "next";
import { dipLenGoogle, monLenGoogle, trangCamKetLenGoogle, trangChungLenGoogle } from "@/domain/len-google";
import type { AnhDayDu } from "@/domain/mon";
import { MAC_DINH, NGON_NGU } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { DS_TRANG, trangThongTin } from "@/shared/config/trang-thong-tin";
import { cacBan, choLenGoogle, diaChi } from "@/shared/lib/seo";
import { trangLenGoogle } from "@/shared/lib/seo-trang";
import { duongDanAnh } from "@/shared/ui/anh";

type Muc = { duong: string; lastModified?: string; images?: string[] };

/**
 * Chỉ có trang được lên Google, mỗi trang một dòng cho từng ngôn ngữ.
 * Ngày cập nhật là ngày sửa thật ghi trong dữ liệu, không phải ngày build.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Bản thử chặn Google ở mọi trang thì sitemap cũng phải trống.
  if (!choLenGoogle) return [];
  const kho = getKho(MAC_DINH);
  const [mon, dip, chinhSach, khoan] = await Promise.all([
    kho.dsMon(),
    kho.dsDip(),
    kho.dsChinhSach(),
    kho.dieuKhoan(),
  ]);
  const camKet = trangCamKetLenGoogle(mon, khoan);
  const trang = await Promise.all(DS_TRANG.map(async (d) => ({ d, len: await trangLenGoogle(d, kho) })));
  const that = mon.filter(monLenGoogle);
  const dipThat = dip.filter((d) => dipLenGoogle(d.slug, mon));
  const moiNhat = [...that, ...dipThat]
    .map((x) => x.capNhat)
    .sort()
    .at(-1);
  const ds: Muc[] = [
    ...(trangChungLenGoogle(mon) ? ["/", "/mon"].map((d) => ({ duong: d, lastModified: moiNhat })) : []),
    ...that.map((m) => ({
      duong: `/mon/${m.slug}`,
      lastModified: m.capNhat,
      images: m.anh.flatMap<AnhDayDu>((a) => a.theoMau ?? [a]).map((a) => diaChi(duongDanAnh(a, 1200))),
    })),
    ...dipThat.map((d) => ({ duong: `/chu-de/${d.slug}`, lastModified: d.capNhat })),
    ...trang.filter((t) => t.len).map(({ d }) => ({ duong: `/${d}`, lastModified: trangThongTin[d].capNhat })),
    ...(camKet ? chinhSach.map((c) => ({ duong: `/chinh-sach/${c.slug}`, lastModified: c.capNhat })) : []),
  ];
  return ds.flatMap(({ duong, ...con }) =>
    NGON_NGU.map((nn) => ({ url: diaChi(duong, nn), ...con, alternates: { languages: cacBan(duong) } })),
  );
}
