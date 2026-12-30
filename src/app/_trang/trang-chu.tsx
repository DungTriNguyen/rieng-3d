import { trangChungLenGoogle } from "@/domain/len-google";
import type { AnhDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { LuoiMon } from "@/features/mon";
import { NutNhan } from "@/features/nhan-tin";
import { DanTen } from "@/features/nhom";
import { ChonMauWeb, TenKhach, TenMauKhach, ThanhTen } from "@/features/thu-chu";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { thuongHieu } from "@/shared/config/brand";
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

/** Tên đặt ra để khách thấy trước dãy móc khóa, không phải tên khách thật. */
const TEN_VI_DU = {
  vi: ["Bảo An", "Khôi", "Đặng Vy", "Quỳnh", "Tú", "Hải Yến"],
  en: ["Anna", "Leo", "Maya", "Sam", "Zoe", "Oliver"],
};

const DOAN = "bien pb-[clamp(64px,10vw,140px)]";

export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const [ds, hoi] = await Promise.all([kho.dsMon(), kho.hoiDap()]);
  const chu = chuTheo(nn);
  const t = chuTrangTheo(nn).trangChu;
  const dsMau = kho.dsMau();
  const theoSlug = (slug: string) => {
    const m = ds.find((x) => x.slug === slug);
    if (!m) throw new Error(`Trang chủ cần món ${slug}`);
    return m;
  };
  const moc = theoSlug("moc-khoa-ten");
  const tenDung = theoSlug("ten-dung");
  const cuonNhua = kho.anh({ tep: "cuon-nhua", ta: t.mauAnh, loai: "tam", viTri: "60% 50%" });

  return (
    <>
      <JsonLd data={shopLd(nn)} />
      <JsonLd data={webLd(nn)} />

      <DayNha
        nn={nn}
        doc={kho.anh({ tep: "day-nha-doc", ta: t.anhDay, loai: "tam", theoMau: true })}
        rong={kho.anh({ tep: "day-nha-rong", ta: t.anhDay, loai: "tam", theoMau: true })}
      />
      <ThanhTen ds={dsMau} soMon={ds.length} />

      <section className={`${DOAN} pt-[clamp(56px,8vw,112px)]`}>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-10 gap-y-2 lg:mb-10">
          <div>
            <h2>{t.keDe}</h2>
            <p className="mt-3 text-phu">{t.keTa}</p>
          </div>
          <LienKet href="/mon" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
            {t.xemCa(ds.length)}
          </LienKet>
        </div>
        <LuoiMon ds={ds} nn={nn} />
      </section>

      <section className="mb-[clamp(64px,10vw,140px)] bg-o bien py-[clamp(48px,7vw,96px)]">
        <h2>{t.nhomDe}</h2>
        <p className="mt-3 mb-7 max-w-[56ch] text-[1.1rem] text-phu lg:mb-10">{t.nhomTa}</p>
        <DanTen mon={{ ten: moc.ten, ma: moc.ma, gia: moc.gia, khac: moc.khac }} ds={dsMau} viDu={TEN_VI_DU[nn]} />
      </section>

      <section className={`${DOAN} grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-[5vw]`}>
        <div className="the-anh aspect-[5/4]">
          <Anh
            anh={tenDung.anh[0]!}
            sizes="(min-width: 1024px) 52vw, 100vw"
            className="absolute inset-0 size-full object-cover"
          />
          <NhanAnh anh={tenDung.anh[0]!} chu={chu} />
        </div>
        <div>
          <h2>{t.chuDe}</h2>
          <p className="mt-4 mb-6 max-w-[48ch] text-phu">{t.chuTa}</p>
          <TenMauKhach khac={tenDung.khac} ds={dsMau} />
          <LienKet href="/mon/ten-dung" className="nut nut-son mt-2 w-full sm:w-auto">
            {t.chuNut}
          </LienKet>
        </div>
      </section>

      <section className={`${DOAN} grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-[5vw]`}>
        <div className="max-lg:order-2">
          <h2>{t.mauDe(dsMau.length)}</h2>
          <p className="mt-4 mb-6 max-w-[48ch] text-phu">{t.mauTa}</p>
          <ChonMauWeb ds={dsMau} />
          <LienKet
            href="/mau-nhua"
            className="flex min-h-11 w-fit items-center font-semibold underline underline-offset-4"
          >
            {t.mauNut}
          </LienKet>
        </div>
        <div className="the-anh aspect-[3/2]">
          <Anh
            anh={cuonNhua}
            sizes="(min-width: 1024px) 52vw, 100vw"
            className="absolute inset-0 size-full object-cover"
          />
          <NhanAnh anh={cuonNhua} chu={chu} />
        </div>
      </section>

      <section className={DOAN}>
        <div className="border-t-2 border-chu pt-8 lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-[5vw] lg:pt-12">
          <h2 className="max-w-[14ch]">{t.riengDe}</h2>
          <div>
            <p className="mt-4 mb-6 max-w-[52ch] text-[1.1rem] text-phu lg:mt-0">{t.riengTa}</p>
            <LienKet href="/lam-rieng" className="nut nut-vien w-full sm:w-auto">
              {t.riengNut}
            </LienKet>
          </div>
        </div>
      </section>

      <section className={`${DOAN} grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-[5vw]`}>
        <div>
          <h2>{t.hoiDap}</h2>
          <LienKet
            href="/hoi-dap"
            className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
          >
            {chuTrangTheo(nn).hoiDap.xemThem}
          </LienKet>
        </div>
        <div>
          <HoiDap ds={hoi.filter((h) => h.trangChu)} />
          <NutNhan className="nut nut-son mt-8 w-full sm:w-auto">{chu.chung.nhanShop}</NutNhan>
        </div>
      </section>
    </>
  );
}

/**
 * Đầu trang: cả dãy nhà xám, một căn mang màu và tên khách. Điện thoại dùng ảnh gần vuông nằm dưới chữ,
 * máy tính dùng ảnh ngang nằm sau chữ. Nhãn tên bám theo căn nhà, vị trí ghi ở .day-nha trong globals.css.
 */
function DayNha({ nn, doc, rong }: { nn: NgonNgu; doc: AnhDayDu; rong: AnhDayDu }) {
  const t = chuTrangTheo(nn).trangChu;
  const ngang = (mau: string) => {
    const a = rong.theoMau!.find((x) => x.mau === mau)!;
    return (["avif", "webp"] as const).map((d) => (
      <source key={d} media="(min-width: 640px)" type={`image/${d}`} srcSet={boAnh(a, d)} sizes="100vw" />
    ));
  };
  return (
    <section className="day-nha luon-sang">
      <div className="day-nha-chu bien">
        <h1>
          <span className="block">{t.dayNha}</span>
          <span className="block break-words">
            {t.canNayTruoc}
            <TenKhach khong={t.ban} />.
          </span>
        </h1>
        <p className="mt-4 max-w-[44ch] text-[1.1rem] text-phu">{t.ta}</p>
      </div>
      <div className="day-nha-anh">
        <Anh
          anh={doc}
          nguonMau={ngang}
          sizes="100vw"
          uuTien
          className="absolute inset-0 size-full object-cover object-bottom"
        />
        <p className="day-nha-ten" aria-hidden="true">
          <span>
            {t.nhaCua}
            <TenKhach khong={t.ban} />
          </span>
        </p>
        <NhanAnh anh={doc} chu={chuTheo(nn)} />
      </div>
    </section>
  );
}
