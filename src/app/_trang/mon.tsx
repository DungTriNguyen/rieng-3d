import { notFound } from "next/navigation";
import { hienGia, hienSoNgay } from "@/domain/gia";
import { monLenGoogle } from "@/domain/len-google";
import { coLoaiAnh, monCungDip } from "@/domain/mon";
import { MAC_DINH, type NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { gonMon, KhungMon, LuoiMon } from "@/features/mon";
import { chuTheo } from "@/shared/config/chu-theo";
import { JsonLd } from "@/shared/lib/json-ld";
import { duongDanLd, monLd, pageMetadata } from "@/shared/lib/seo";
import { BoAnh } from "@/shared/ui/bo-anh";
import { DuongDan } from "@/shared/ui/duong-dan";
import { GhiCong } from "@/shared/ui/ghi-cong";

/** Địa chỉ giống nhau ở mọi ngôn ngữ. */
export const thamSo = async () => (await getKho(MAC_DINH).dsTrangMon()).map(({ slug }) => ({ slug }));

export async function seo(nn: NgonNgu, slug: string) {
  const mon = await getKho(nn).mon(slug);
  if (!mon) return {};
  return pageMetadata({
    nn,
    duong: `/mon/${mon.slug}`,
    ...mon.seo,
    anhChiaSe: `mon-${mon.slug}`,
    lenGoogle: monLenGoogle(mon),
  });
}

export async function Trang({ nn, slug }: { nn: NgonNgu; slug: string }) {
  const kho = getKho(nn);
  const mon = await kho.mon(slug);
  if (!mon) notFound();
  const [ds, khoan] = await Promise.all([kho.dsMon(), kho.dieuKhoan()]);
  const cungDip = monCungDip(mon, ds, 4);
  const chu = chuTheo(nn);
  const t = chu.mon;
  const nhan = mon.trangThai === "nhan-dat";
  const chuaNhan = mon.trangThai === "an" ? t.tamNgung : t.chuaNhan;
  const buoc = [
    { ten: chu.chung.trangChu, href: "/" },
    { ten: chu.chung.tatCaMon, href: "/mon" },
    { ten: mon.ten, href: `/mon/${mon.slug}` },
  ];
  const soLieu: [string, string][] = [
    [t.kichThuoc, mon.kichThuoc],
    [t.chatLieu, mon.nhua],
    [t.thoiGian, hienSoNgay(mon.soNgay, nn)],
  ];

  return (
    <article className="bien pt-1 pb-24">
      <JsonLd data={monLd(mon, nn)} />
      <JsonLd data={duongDanLd(buoc, nn)} />
      <DuongDan nn={nn} buoc={buoc} className="mb-3 lg:mb-6" />
      <KhungMon
        mon={gonMon(mon)}
        dsMau={kho.dsMau()}
        dau={
          <>
            <h1 className="text-[clamp(1.8rem,3.4vw,2.9rem)]">{mon.ten}</h1>
            <p className="mt-3 flex flex-wrap items-baseline gap-x-5 gap-y-1">
              <b className="text-[1.5rem] font-semibold tabular-nums">
                {mon.trangThai === "sap-co" && `${chu.chung.giaDuKien} `}
                {hienGia(mon, nn)}
              </b>
              <span className="text-phu">{nhan ? chu.chung.lamTrong(hienSoNgay(mon.soNgay, nn)) : chuaNhan}</span>
            </p>
            <p className="mt-3 max-w-[52ch] text-[1.1rem]">{mon.cauTa}</p>
          </>
        }
        anh={<BoAnh ds={mon.anh} nn={nn} />}
        than={
          <>
            <div className="grid max-w-[62ch] gap-4">
              {mon.moTa.map((d) => (
                <p key={d}>{d}</p>
              ))}
              {mon.demo && (
                <p className="text-[.95rem] text-phu">
                  {coLoaiAnh(mon.anh, ["hinh-ve"]) && `${t.monMauVe} `}
                  {coLoaiAnh(mon.anh, ["tam", "tac-gia"]) && `${t.monMauAnh} `}
                  {t.monMau}
                </p>
              )}
            </div>
            <dl className="so-lieu mt-6">
              {soLieu.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            {mon.thietKe && <GhiCong nn={nn} mau={mon.thietKe} className="mt-5 text-[.95rem] text-phu" />}
            <details className="gap-mo" open>
              <summary>{t.luuY}</summary>
              <ul className="grid gap-1.5">
                {mon.luuY.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </details>
            <details className="gap-mo">
              <summary>{t.deLamGi}</summary>
              <p>{mon.deLamGi}</p>
            </details>
            <details className="gap-mo">
              <summary>{t.cachLam}</summary>
              <p>{mon.cachLam}</p>
            </details>
            {nhan && (
              <details className="gap-mo">
                <summary>{t.giaoHang}</summary>
                <p>{t.giaoHangTa(hienSoNgay(khoan.giaoHangNgay, nn), khoan.baoLoiNgay)}</p>
              </details>
            )}
          </>
        }
      />
      {cungDip.length > 0 && (
        <section className="mt-20 lg:mt-28">
          <h2 className="mb-7 text-[clamp(1.4rem,2.6vw,2.1rem)]">{t.cungDip}</h2>
          <LuoiMon ds={cungDip} nn={nn} />
        </section>
      )}
    </article>
  );
}
