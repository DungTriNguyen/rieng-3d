import { notFound } from "next/navigation";
import { MAC_DINH, type NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { BanXem, gonMon } from "@/features/mon";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { pageMetadata } from "@/shared/lib/seo";
import { BoAnh } from "@/shared/ui/bo-anh";

/** Link thiết kế. Tên khách đọc ở trình duyệt nên trang vẫn dựng sẵn được. Không ép force-static. */
/** Địa chỉ giống nhau ở mọi ngôn ngữ. */
export const thamSo = async () => (await getKho(MAC_DINH).dsTrangMon()).map(({ slug }) => ({ slug }));

export async function seo(nn: NgonNgu, slug: string) {
  const mon = await getKho(nn).mon(slug);
  if (!mon) return {};
  return pageMetadata({
    nn,
    duong: `/xem/${mon.slug}`,
    tieuDe: chuTheo(nn).xem.tieuDe(mon.ten),
    moTa: chuTrangTheo(nn).xem.moTa(mon.ten),
    anhChiaSe: `mon-${mon.slug}`,
    lenGoogle: false,
  });
}

export async function Trang({ nn, slug }: { nn: NgonNgu; slug: string }) {
  const mon = await getKho(nn).mon(slug);
  if (!mon) notFound();
  return (
    <div className="bien pt-6 pb-24 lg:pt-10">
      <h1 className="mb-6 text-[clamp(1.5rem,2.8vw,2.2rem)] lg:mb-10">{chuTheo(nn).xem.tieuDe(mon.ten)}</h1>
      <BanXem dsMau={getKho(nn).dsMau()} mon={gonMon(mon)} anh={<BoAnh ds={mon.anh.slice(0, 1)} nn={nn} />} />
    </div>
  );
}
