import { hienGia, hienSoNgay } from "@/domain/gia";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { LichDip } from "@/features/chu-de";
import { chuTrangTheo } from "@/shared/config/chu-theo";
import { buocTrang, seoTrang } from "@/shared/lib/seo-trang";
import { LienKet } from "@/shared/ui/lien-ket";
import { KhungDoc, MucDoc, YDoc } from "@/shared/ui/khung-doc";

export const seo = (nn: NgonNgu) => seoTrang("cach-dat", getKho(nn), nn);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const [mon, dip, khoan, chinhSach] = await Promise.all([
    kho.dsMon(),
    kho.dsDip(),
    kho.dieuKhoan(),
    kho.dsChinhSach(),
  ]);
  const t = chuTrangTheo(nn).cachDat;
  const giao = hienSoNgay(khoan.giaoHangNgay, nn);
  const [cotMon, cotNgay, cotGia] = t.ngayCot;
  const lk = "inline-flex min-h-11 items-center underline underline-offset-4";

  return (
    <KhungDoc nn={nn} buoc={buocTrang("cach-dat", nn)} tieuDe={t.tieuDe} moDau={t.moDau}>
      <MucDoc de={t.buocDe}>
        <ol className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
          {t.buoc(khoan.datCocPhanTram, khoan.suaHinhLan, giao).map((b, i) => (
            <li key={b.de} className="grid grid-cols-[2.2rem_1fr]">
              <span className="chu-de-muc text-[1.9rem] leading-none text-chu" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <h3 className="text-[1.1rem]">{b.de}</h3>
                <p className="mt-1.5 text-phu">{b.ta}</p>
              </div>
            </li>
          ))}
        </ol>
      </MucDoc>
      <MucDoc de={t.motDe}>
        <p>{t.mot}</p>
        <ul className="flex flex-wrap gap-x-8">
          {(
            [
              ["/mon", t.motLink.mon],
              ["/dat-nhom", t.motLink.nhom],
              ["/lam-rieng", t.motLink.rieng],
            ] as const
          ).map(([duong, ten]) => (
            <li key={duong}>
              <LienKet href={duong} className={lk}>
                {ten}
              </LienKet>
            </li>
          ))}
        </ul>
      </MucDoc>
      <MucDoc de={t.guiDe}>
        <YDoc ds={t.gui} />
      </MucDoc>
      <MucDoc de={t.ngayDe} ta={t.ngayTa(giao)}>
        <table className="bang-nhua w-full border-collapse">
          <thead>
            <tr>
              {t.ngayCot.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mon
              .filter((m) => m.trangThai === "nhan-dat")
              .map((m) => (
                <tr key={m.slug}>
                  <th scope="row" data-cot={cotMon}>
                    <LienKet href={`/mon/${m.slug}`} className={lk}>
                      {m.ten}
                    </LienKet>
                  </th>
                  <td data-cot={cotNgay}>{hienSoNgay(m.soNgay, nn)}</td>
                  <td data-cot={cotGia} className="tabular-nums">
                    {hienGia(m, nn)}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </MucDoc>
      {dip.some((d) => d.hanDat) && (
        <MucDoc de={t.hanDe} ta={t.hanTa}>
          <ul>
            {dip
              .filter((d) => d.hanDat)
              .map((d) => (
                <li key={d.slug} className="border-t border-ke last:border-b">
                  <LienKet
                    href={`/chu-de/${d.slug}`}
                    className="flex min-h-14 flex-wrap items-baseline justify-between gap-x-6 py-3.5"
                  >
                    <span className="chu-de-muc text-[1.1rem] leading-tight">{d.ten}</span>
                    <span className="text-phu">
                      <LichDip lich={d} cauTa={d.cauTa} />
                    </span>
                  </LienKet>
                </li>
              ))}
          </ul>
        </MucDoc>
      )}
      <MucDoc de={t.themDe}>
        <ul className="flex flex-wrap gap-x-8">
          {chinhSach.map((c) => (
            <li key={c.slug}>
              <LienKet href={`/chinh-sach/${c.slug}`} className={lk}>
                {c.ten}
              </LienKet>
            </li>
          ))}
        </ul>
        <LienKet href="/mon" className="nut nut-son justify-self-start max-sm:w-full">
          {t.nut}
        </LienKet>
      </MucDoc>
    </KhungDoc>
  );
}
