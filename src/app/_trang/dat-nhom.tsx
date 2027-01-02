import { dinhDangTien, hienGia, hienSoNgay } from "@/domain/gia";
import { giaTungMoc } from "@/domain/gia-nhom";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { FormNhom } from "@/features/nhom";
import { chuTrangTheo } from "@/shared/config/chu-theo";
import { TEN_VI_DU } from "@/shared/config/ten-vi-du";
import { buocTrang, seoTrang } from "@/shared/lib/seo-trang";
import { KhungDoc, MucDoc, YDoc } from "@/shared/ui/khung-doc";
import { LienKet } from "@/shared/ui/lien-ket";

/** Trang nhắm từ khóa móc khóa theo yêu cầu, nên móc khóa đứng đầu và được chọn sẵn. */
const MON_DAU = "moc-khoa-ten";

export const seo = (nn: NgonNgu) => seoTrang("dat-nhom", getKho(nn), nn);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const [tatCa, khoan, nhom] = await Promise.all([kho.dsMon(), kho.dieuKhoan(), kho.giaNhom()]);
  const mon = tatCa
    .filter((m) => m.datNhom && m.trangThai === "nhan-dat")
    .sort((a, b) => Number(b.slug === MON_DAU) - Number(a.slug === MON_DAU));
  if (!mon.length) throw new Error("Trang đặt nhóm cần ít nhất một món có datNhom");
  const t = chuTrangTheo(nn).datNhom;
  const giaTheoSo = (slug: string) => giaTungMoc(nhom, slug);
  const conTrong = mon.some((m) => giaTheoSo(m.slug).includes(null));

  return (
    <KhungDoc nn={nn} buoc={buocTrang("dat-nhom", nn)} tieuDe={t.tieuDe} moDau={t.moDau}>
      <section className="mt-10 lg:mt-14">
        <FormNhom
          ds={mon.map(({ slug, ten, ma, gia, bac, kieu, mau, khac }) => ({ slug, ten, ma, gia, bac, kieu, mau, khac }))}
          dsMau={kho.dsMau()}
          viDu={TEN_VI_DU[nn]}
        />
      </section>
      <MucDoc de={t.giaDe} ta={t.giaTa}>
        <table className="bang-nhua bang-gia w-full border-collapse">
          <thead>
            <tr>
              {[t.cot.mon, t.cot.le, ...nhom.moc.map(t.tuMoc), t.cot.ngay].map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mon.map((m) => (
              <tr key={m.slug}>
                <th scope="row">
                  <LienKet
                    href={`/mon/${m.slug}`}
                    className="inline-flex min-h-11 items-center underline underline-offset-4"
                  >
                    {m.ten}
                  </LienKet>
                </th>
                <td data-cot={t.cot.le} className="tabular-nums">
                  {hienGia(m, nn)}
                </td>
                {giaTheoSo(m.slug).map((g, i) => (
                  <td key={nhom.moc[i]} data-cot={t.tuMoc(nhom.moc[i]!)} className="o-gia tabular-nums">
                    {g === null ? (
                      <>
                        <span aria-hidden="true">–</span>
                        <span className="sr-only">{t.chuaGia}</span>
                      </>
                    ) : (
                      dinhDangTien(g, nn)
                    )}
                  </td>
                ))}
                <td data-cot={t.cot.ngay}>{hienSoNgay(m.soNgay, nn)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {conTrong && <p className="text-phu">{t.giaCho}</p>}
      </MucDoc>
      <MucDoc de={t.soatDe}>
        <YDoc ds={t.soat} />
      </MucDoc>
      <MucDoc de={t.buocDe}>
        <ol className="grid gap-4">
          {t.buoc(khoan.datCocPhanTram, khoan.suaHinhLan).map((b, i) => (
            <li key={b} className="grid grid-cols-[2.2rem_1fr] items-baseline">
              <span className="chu-de-muc text-[1.4rem] leading-none" aria-hidden="true">
                {i + 1}
              </span>
              <span>{b}</span>
            </li>
          ))}
        </ol>
      </MucDoc>
      <MucDoc de={t.rieng}>
        <p>{t.riengTa}</p>
      </MucDoc>
      <MucDoc de={t.hoiDe}>
        <p>{t.hoiTa}</p>
        <LienKet href="/lam-rieng" className="nut nut-vien justify-self-start max-sm:w-full">
          {t.hoiNut}
        </LienKet>
      </MucDoc>
    </KhungDoc>
  );
}
