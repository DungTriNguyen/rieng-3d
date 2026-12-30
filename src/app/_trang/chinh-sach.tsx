import { notFound } from "next/navigation";
import { trangCamKetLenGoogle } from "@/domain/len-google";
import { MAC_DINH, type NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { MucBai } from "@/features/bai-viet";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { pageMetadata } from "@/shared/lib/seo";
import { LienKet } from "@/shared/ui/lien-ket";
import { KhungDoc, MucDoc } from "@/shared/ui/khung-doc";

/** Địa chỉ giống nhau ở mọi ngôn ngữ. */
export const thamSo = async () => (await getKho(MAC_DINH).dsChinhSach()).map(({ slug }) => ({ slug }));

const tim = async (nn: NgonNgu, slug: string) => (await getKho(nn).dsChinhSach()).find((x) => x.slug === slug);

export async function seo(nn: NgonNgu, slug: string) {
  const x = await tim(nn, slug);
  if (!x) return {};
  const [mon, khoan] = await Promise.all([getKho(nn).dsMon(), getKho(nn).dieuKhoan()]);
  return pageMetadata({
    nn,
    duong: `/chinh-sach/${x.slug}`,
    ...x.seo,
    anhChiaSe: "trang-chu",
    lenGoogle: trangCamKetLenGoogle(mon, khoan),
  });
}

export async function Trang({ nn, slug }: { nn: NgonNgu; slug: string }) {
  const x = await tim(nn, slug);
  if (!x) notFound();
  const [ds, khoan] = await Promise.all([getKho(nn).dsChinhSach(), getKho(nn).dieuKhoan()]);
  const t = chuTrangTheo(nn).chinhSach;
  const buoc = [
    { ten: chuTheo(nn).chung.trangChu, href: "/" },
    { ten: x.ten, href: `/chinh-sach/${x.slug}` },
  ];
  return (
    <KhungDoc
      nn={nn}
      buoc={buoc}
      tieuDe={x.tieuDe}
      moDau={x.moDau}
      canhDau={khoan.demo && <p className="border-l-2 border-nhan pl-4">{t.nhap}</p>}
    >
      <MucBai ds={x.muc} nn={nn} />
      <nav aria-label={t.khac}>
        <MucDoc de={t.khac}>
          <ul className="flex flex-wrap gap-x-8">
            {ds
              .filter((c) => c.slug !== x.slug)
              .map((c) => (
                <li key={c.slug}>
                  <LienKet
                    href={`/chinh-sach/${c.slug}`}
                    className="inline-flex min-h-11 items-center underline underline-offset-4"
                  >
                    {c.ten}
                  </LienKet>
                </li>
              ))}
          </ul>
        </MucDoc>
      </nav>
    </KhungDoc>
  );
}
