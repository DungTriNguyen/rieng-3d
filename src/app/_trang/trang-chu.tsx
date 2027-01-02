import type { ReactNode } from "react";
import { trangChungLenGoogle } from "@/domain/len-google";
import { coLoaiAnh, conAnhMuon, type AnhDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { ThongBaoDip } from "@/features/chu-de";
import { KeMon } from "@/features/mon";
import { NutNhan } from "@/features/nhan-tin";
import { DanTen } from "@/features/nhom";
import { BangMau, TenKhach, TenMauKhach, ThanhTen } from "@/features/thu-chu";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { thuongHieu } from "@/shared/config/brand";
import { TEN_VI_DU } from "@/shared/config/ten-vi-du";
import { JsonLd } from "@/shared/lib/json-ld";
import { pageMetadata, shopLd, webLd } from "@/shared/lib/seo";
import { Anh, boAnh } from "@/shared/ui/anh";
import { HoiDap } from "@/shared/ui/hoi-dap";
import { LienKet } from "@/shared/ui/lien-ket";
import { NhanAnh } from "@/shared/ui/nhan-anh";

export async function seo(nn: NgonNgu) {
  return pageMetadata({
    nn,
    duong: "/",
    tieuDe: `${thuongHieu.ten}, ${thuongHieu.nganhHang[nn]}`,
    moTa: chuTrangTheo(nn).trangChu.moTa,
    anhChiaSe: "trang-chu",
    lenGoogle: trangChungLenGoogle(await getKho(nn).dsMon()),
    nguyenTieuDe: true,
  });
}

const LIEN = "inline-flex min-h-11 items-center font-semibold underline underline-offset-4";

export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  /** Tìm cả món đang ẩn, vì vài phần của trang vẽ theo vùng chữ của món đó. */
  const theoSlug = async (slug: string) => {
    const m = await kho.mon(slug);
    if (!m) throw new Error(`Trang chủ cần món ${slug}`);
    return m;
  };
  const [ds, dip, hoi, { lienHe }] = await Promise.all([kho.dsMon(), kho.dsDip(), kho.hoiDap(), kho.cuaHang()]);
  const nha = await theoSlug("can-nha-nho");
  const moc = await theoSlug("moc-khoa-ten");
  const tenDung = await theoSlug("ten-dung");
  const chu = chuTheo(nn);
  const t = chuTrangTheo(nn).trangChu;
  const dsMau = kho.dsMau();
  const tam = (tep: string, ta: string, viTri = "50% 50%") => kho.anh({ tep, ta, viTri, loai: "tam", theoMau: true });
  // Ô lớn đầu kệ là căn nhà, ô nằm ngang cuối kệ là móc khóa vì ảnh đó cắt ngang vẫn đủ hình.
  const ke = [nha, ...ds.filter((m) => m !== nha && m !== moc), moc].filter((m) => ds.includes(m));
  // Căn nhà chưa có ảnh thật thì ô lớn dùng ảnh minh họa chụp dọc, hợp khung hơn ảnh đầu của món.
  const anhLon = ke[0] === nha && !coLoaiAnh(nha.anh, ["that"]) ? tam("nha-tren-tay", t.anhTay, "50% 72%") : undefined;

  return (
    <div className="trang-chu">
      <JsonLd data={shopLd(lienHe, nn)} />
      <JsonLd data={webLd(nn)} />

      <DayNha nn={nn} doc={tam("day-nha-doc", t.anhDay)} rong={tam("day-nha-rong", t.anhDay)}>
        <ThongBaoDip
          banMau={ds.some((m) => m.demo)}
          ds={dip.map(({ slug, ten, thuTu, ngayLe, moTu, hanDat }) => ({ slug, ten, thuTu, ngayLe, moTu, hanDat }))}
        />
      </DayNha>
      <ThanhTen ds={dsMau} soMon={ds.length} />

      <section className="bien doan">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-12 gap-y-3 lg:mb-12">
          <div>
            <h2>{t.keDe}</h2>
            <p className="mt-4 max-w-[44ch] text-[1.08rem] text-phu">
              {t.keTa} {conAnhMuon(ds) && chu.chung.mauAnhXemThu}
            </p>
          </div>
          <LienKet href="/mon" className={LIEN}>
            {t.xemCa(ds.length)}
          </LienKet>
        </div>
        <KeMon ds={ke} nn={nn} anhLon={anhLon} />
      </section>

      {ds.includes(tenDung) && (
        <section className="bg-o bien doan">
          <div className="mb-8 grid items-end gap-x-[5vw] gap-y-4 lg:mb-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
            <h2 className="max-w-[12ch]">{t.chuDe}</h2>
            <p className="max-w-[46ch] text-phu">{t.chuTa}</p>
          </div>
          <TenMauKhach khac={tenDung.khac} ds={dsMau} />
          <LienKet href="/mon/ten-dung" className="nut nut-son mt-4 w-full sm:w-auto">
            {t.chuNut}
          </LienKet>
        </section>
      )}

      <section className="bien doan">
        <h2>{t.nhomDe}</h2>
        <p className="mt-4 mb-8 max-w-[56ch] text-[1.08rem] text-phu lg:mb-12">{t.nhomTa}</p>
        <DanTen khac={moc.khac} ds={dsMau} viDu={TEN_VI_DU[nn]} />
      </section>

      <section className="doi">
        <AnhDoi anh={tam("mot-can-nha", t.anhMot, "50% 100%")} chu={chu} />
        <div className="doi-chu">
          <h2>{t.motDe}</h2>
          <p className="mt-5 mb-8 max-w-[46ch] text-[1.08rem] text-phu">{t.mot}</p>
          <dl>
            {t.motY.map(([de, ta]) => (
              <div
                key={de}
                className="grid gap-x-5 gap-y-1 border-t border-ke py-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]"
              >
                <dt className="font-semibold">{de}</dt>
                <dd className="text-phu">{ta}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="doi doi-nguoc">
        <AnhDoi anh={tam("cuon-mau", t.mauAnh, "60% 0%")} chu={chu} />
        <div className="doi-chu">
          <h2>{t.mauDe(dsMau.length)}</h2>
          <p className="mt-5 mb-8 max-w-[46ch] text-phu">{t.mauTa}</p>
          <BangMau ds={dsMau} />
        </div>
      </section>

      <section className="grid gap-8 bien doan lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-[5vw]">
        <div className="the-anh tran-le aspect-[3/2.15]">
          <AnhTam anh={tam("nhin-gan", t.anhGan)} chu={chu} sizes="(min-width: 1024px) 54vw, 100vw" />
        </div>
        <div>
          <h2>{t.ganDe}</h2>
          <p className="mt-5 mb-4 max-w-[46ch] text-[1.08rem] text-phu">{t.ganTa}</p>
          <LienKet href="/mau-nhua" className={LIEN}>
            {t.mauNut}
          </LienKet>
        </div>
      </section>

      <section className="grid gap-8 bien pb-[clamp(68px,8.6vw,132px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-[5vw]">
        <div>
          <h2 className="max-w-[9ch]">{t.hoiDap}</h2>
          <LienKet href="/hoi-dap" className={`${LIEN} mt-3`}>
            {chuTrangTheo(nn).hoiDap.xemThem}
          </LienKet>
        </div>
        <div>
          <HoiDap ds={hoi.filter((h) => h.trangChu)} />
          <NutNhan className="nut nut-son mt-8 w-full sm:w-auto">{chu.chung.nhanShop}</NutNhan>
        </div>
      </section>

      <section className="khoi-mau bien doan">
        <div>
          <h2>{t.riengDe}</h2>
          <p className="mt-5 max-w-[52ch] text-[1.08rem]">{t.riengTa}</p>
        </div>
        <LienKet href="/lam-rieng" className="nut nut-nguoc w-full sm:w-auto">
          {t.riengNut}
        </LienKet>
      </section>
    </div>
  );
}

type AnhVaChu = { anh: AnhDayDu; chu: ReturnType<typeof chuTheo> };

function AnhTam({ anh, chu, sizes }: AnhVaChu & { sizes: string }) {
  return (
    <>
      <Anh anh={anh} sizes={sizes} className="absolute inset-0 size-full object-cover" />
      <NhanAnh anh={anh} chu={chu} />
    </>
  );
}

/** Ảnh chiếm trọn nửa màn hình, cạnh phần chữ. */
function AnhDoi(p: AnhVaChu) {
  return (
    <div className="doi-anh">
      <AnhTam {...p} sizes="(min-width: 1024px) 50vw, 100vw" />
    </div>
  );
}

/**
 * Đầu trang: các dãy nhà xám tràn màn hình, một căn mang màu và tên khách. Điện thoại dùng ảnh cắt gần căn đó,
 * nằm dưới chữ. Màn rộng dùng cả ảnh, chữ nằm trên. Vị trí nhãn tên ghi ở .day-nha trong globals.css.
 */
function DayNha({ nn, doc, rong, children }: { nn: NgonNgu; doc: AnhDayDu; rong: AnhDayDu; children: ReactNode }) {
  const t = chuTrangTheo(nn).trangChu;
  const ngang = (mau: string) => {
    const a = rong.theoMau!.find((x) => x.mau === mau)!;
    return (["avif", "webp"] as const).map((d) => (
      <source key={d} media="(min-width: 640px)" type={`image/${d}`} srcSet={boAnh(a, d)} sizes="max(100vw, 150vh)" />
    ));
  };
  return (
    <section className="day-nha luon-sang">
      <div className="day-nha-chu">
        <h1>
          <span className="block">{t.dayNha}</span>
          <span className="block break-words">
            {t.canNayTruoc}
            <TenKhach khong={t.ban} />.
          </span>
        </h1>
        <p className="mt-4 mb-2 max-w-[38ch] text-[1.1rem] lg:mt-5">{t.ta}</p>
        {children}
      </div>
      <div className="day-nha-anh">
        <Anh anh={doc} nguonMau={ngang} sizes="100vw" uuTien className="absolute inset-0 size-full object-cover" />
        <p className="day-nha-ten" aria-hidden="true" data-can-nha="that">
          <span>
            {t.nhaCua}
            <TenKhach khong={t.ban} />
          </span>
        </p>
      </div>
      <NhanAnh anh={doc} chu={chuTheo(nn)} />
    </section>
  );
}
