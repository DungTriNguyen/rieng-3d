import { soThapPhan } from "@/domain/so";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { FormRieng } from "@/features/lam-rieng";
import { DongMon } from "@/features/mon";
import { chuTrangTheo } from "@/shared/config/chu-theo";
import { buocTrang, seoTrang } from "@/shared/lib/seo-trang";
import { KhungDoc, MucDoc, YDoc } from "@/shared/ui/khung-doc";

/** Món hay bị hỏi làm riêng mà thật ra đã có mẫu. */
const CO_SAN = ["can-nha-nho", "ten-dung", "moc-khoa-ten"];

export const seo = (nn: NgonNgu) => seoTrang("lam-rieng", getKho(nn), nn);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const [mon, khoan] = await Promise.all([kho.dsMon(), kho.dieuKhoan()]);
  const t = chuTrangTheo(nn).lamRieng;
  const coSan = CO_SAN.flatMap((s) => mon.filter((m) => m.slug === s));
  return (
    <KhungDoc nn={nn} buoc={buocTrang("lam-rieng", nn)} tieuDe={t.tieuDe} moDau={t.moDau}>
      <MucDoc de={t.formDe}>
        <FormRieng canhDaiNhatMm={khoan.canhDaiNhatMm} />
      </MucDoc>
      <MucDoc de={t.nhanDe}>
        <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {t.nhan.map((n) => (
            <div key={n.de}>
              <dt className="chu-de-muc text-[1.1rem] leading-tight">{n.de}</dt>
              <dd className="mt-1.5 text-phu">{n.ta}</dd>
            </div>
          ))}
        </dl>
      </MucDoc>
      <MucDoc de={t.doDe}>
        <YDoc ds={t.do} />
      </MucDoc>
      <MucDoc de={t.soDe}>
        <dl className="so-lieu">
          {t
            .so(
              khoan.datCocPhanTram,
              khoan.suaHinhLan,
              soThapPhan(khoan.saiSoMm, nn),
              soThapPhan(khoan.canhDaiNhatMm / 10, nn),
            )
            .map((x) => (
              <div key={x.de}>
                <dt>{x.de}</dt>
                <dd>{x.ta}</dd>
              </div>
            ))}
        </dl>
      </MucDoc>
      <MucDoc de={t.giaDe}>
        {t.gia.map((g) => (
          <p key={g}>{g}</p>
        ))}
      </MucDoc>
      <MucDoc de={t.khongDe}>
        <YDoc ds={t.khong} />
      </MucDoc>
      {coSan.length > 0 && (
        <MucDoc de={t.sanDe}>
          <DongMon nn={nn} ds={coSan} />
        </MucDoc>
      )}
    </KhungDoc>
  );
}
