import { kenhHien, TEN_KENH } from "@/domain/kenh";
import { TIN_MO } from "@/domain/tin-nhan";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { NutNhan } from "@/features/nhan-tin";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { buocTrang, seoTrang } from "@/shared/lib/seo-trang";
import { BieuTuong } from "@/shared/ui/bieu-tuong";
import { LienKet } from "@/shared/ui/lien-ket";
import { NguoiBan } from "@/shared/ui/nguoi-ban";
import { KhungDoc, MucDoc } from "@/shared/ui/khung-doc";

export const seo = (nn: NgonNgu) => seoTrang("lien-he", getKho(nn), nn);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const { lienHe, nguoiBan } = await getKho(nn).cuaHang();
  const t = chuTrangTheo(nn).lienHe;
  const dong =
    "flex min-h-14 w-full items-center border-t border-ke py-3 text-left chu-de-muc text-[1.1rem] leading-tight";
  return (
    <KhungDoc nn={nn} buoc={buocTrang("lien-he", nn)} tieuDe={t.tieuDe} moDau={t.moDau}>
      <MucDoc de={t.kenhDe} ta={t.kenhTa}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {kenhHien(lienHe).map((k) => (
            <li key={k}>
              <NutNhan className="kenh w-full bg-o text-[1.05rem] font-semibold">
                {k !== "zalo" && <BieuTuong ten={k} />}
                {TEN_KENH[k]}
              </NutNhan>
            </li>
          ))}
        </ul>
      </MucDoc>
      <MucDoc de={t.viecDe}>
        <ul className="border-b border-ke">
          <li>
            <NutNhan loi={TIN_MO[nn].chung} className={dong}>
              {t.viec.hoi}
            </NutNhan>
          </li>
          <li>
            <LienKet href="/lam-rieng" className={dong}>
              {t.viec.rieng}
            </LienKet>
          </li>
          <li>
            <LienKet href="/dat-nhom" className={dong}>
              {t.viec.nhieu}
            </LienKet>
          </li>
          <li>
            <NutNhan loi={TIN_MO[nn].loi} className={dong}>
              {t.viec.loi}
            </NutNhan>
          </li>
        </ul>
      </MucDoc>
      <MucDoc de={chuTheo(nn).nguoiBan.de}>
        <NguoiBan nn={nn} nguoiBan={nguoiBan} />
      </MucDoc>
    </KhungDoc>
  );
}
