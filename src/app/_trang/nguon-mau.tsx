import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { NutNhan } from "@/features/nhan-tin";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { buocTrang, seoTrang } from "@/shared/lib/seo-trang";
import { GhiCong } from "@/shared/ui/ghi-cong";
import { LienKet } from "@/shared/ui/lien-ket";
import { KhungDoc, MucDoc, YDoc } from "@/shared/ui/khung-doc";

export const seo = (nn: NgonNgu) => seoTrang("nguon-mau", getKho(nn), nn);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const [mon, anh] = await Promise.all([getKho(nn).dsMon(), getKho(nn).nguonAnh()]);
  const coMau = mon.some((m) => m.thietKe);
  const t = chuTrangTheo(nn).nguonMau;
  return (
    <KhungDoc nn={nn} buoc={buocTrang("nguon-mau", nn)} tieuDe={t.tieuDe} moDau={t.moDau}>
      {coMau && (
        <MucDoc de={t.mauDe} ta={t.mauTa}>
          <ul>
            {mon.map(
              (m) =>
                m.thietKe && (
                  <li key={m.slug} className="border-t border-ke py-3 last:border-b">
                    <LienKet href={`/mon/${m.slug}`} className="inline-flex min-h-11 items-center font-semibold">
                      {m.ten}
                    </LienKet>
                    <GhiCong nn={nn} gon mau={m.thietKe} className="break-words text-phu" />
                  </li>
                ),
            )}
          </ul>
        </MucDoc>
      )}
      {coMau && (
        <MucDoc de={t.doiDe}>
          <YDoc ds={t.doi} />
        </MucDoc>
      )}
      <MucDoc de={t.anhDe} ta={t.anhTa}>
        <ul>
          {anh.map((a) => (
            <li key={a.link} className="border-t border-ke py-4 last:border-b">
              <p>
                {a.anh}:{" "}
                <a href={a.link} rel="noopener" className="underline underline-offset-4">
                  {a.nguoiChup ?? t.chuaRo}
                </a>
                .{a.doi && ` ${a.doi}.`}
              </p>
            </li>
          ))}
        </ul>
      </MucDoc>
      <MucDoc de={t.tacGiaDe}>
        <p>{t.tacGiaTa}</p>
        <NutNhan className="nut nut-son justify-self-start max-sm:w-full">{chuTheo(nn).chung.nhanShop}</NutNhan>
      </MucDoc>
    </KhungDoc>
  );
}
