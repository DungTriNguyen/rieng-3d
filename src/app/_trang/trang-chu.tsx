import { trangChungLenGoogle } from "@/domain/len-google";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { LuoiMon } from "@/features/mon";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { thuongHieu } from "@/shared/config/brand";
import { JsonLd } from "@/shared/lib/json-ld";
import { pageMetadata, shopLd, webLd } from "@/shared/lib/seo";
import { Anh } from "@/shared/ui/anh";
import { BangNhua } from "@/shared/ui/bang-nhua";
import { HoiDap } from "@/shared/ui/hoi-dap";
import { LienKet } from "@/shared/ui/lien-ket";
import { NhanAnh } from "@/shared/ui/nhan-anh";

/** Ảnh lớn đầu trang lấy từ ảnh đầu của món này. */
const MON_DAU_TRANG = "can-nha-nho";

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

/** Trang chủ tạm của bước dựng khung. Thanh gõ tên và chọn màu cho cả trang làm ở bước sau. */
export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const [ds, hoi] = await Promise.all([kho.dsMon(), kho.hoiDap()]);
  const monDau = ds.find((m) => m.slug === MON_DAU_TRANG) ?? ds[0]!;
  const chu = chuTheo(nn);
  const t = chu.trangChu;

  return (
    <>
      <JsonLd data={shopLd(nn)} />
      <JsonLd data={webLd(nn)} />

      <section className="grid items-center gap-8 bien pt-6 pb-[clamp(56px,8vw,112px)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-[5vw] lg:pt-12">
        <div>
          <h1>{t.tieuDe}</h1>
          <p className="mt-5 max-w-[48ch] text-[1.1rem] text-phu">{t.ta}</p>
          <div className="mt-7 grid gap-3 sm:flex sm:flex-wrap">
            <LienKet href="/mon" className="nut nut-son">
              {t.nutMon}
            </LienKet>
            <LienKet href="/lam-rieng" className="nut nut-vien">
              {t.lamRiengNut}
            </LienKet>
          </div>
        </div>
        <div className="the-anh aspect-[5/4] lg:aspect-[8/9]">
          <Anh
            anh={monDau.anh[0]!}
            sizes="(min-width: 1024px) 38vw, 100vw"
            className="absolute inset-0 size-full object-cover"
            uuTien
          />
          <NhanAnh loai={monDau.anh[0]!.loai} chu={chu} />
        </div>
      </section>

      <section className="bien pb-[clamp(64px,10vw,140px)]">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-x-10 gap-y-2 lg:mb-10">
          <h2>{t.dangNhan}</h2>
          <LienKet href="/mon" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
            {t.xemCa(ds.length)}
          </LienKet>
        </div>
        <LuoiMon ds={ds} nn={nn} />
      </section>

      <section className="grid gap-8 bien pb-[clamp(64px,10vw,140px)] lg:grid-cols-2 lg:items-center lg:gap-[5vw]">
        <div className="the-anh aspect-[4/3]">
          <Anh
            anh={kho.anh({ tep: "cuon-nhua", ta: t.mauAnh, loai: "tam", viTri: "60% 50%" })}
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="absolute inset-0 size-full object-cover"
          />
          <NhanAnh loai="tam" chu={chu} />
        </div>
        <div>
          <h2>{t.mauDe}</h2>
          <p className="mt-4 max-w-[44ch] text-phu">{t.mauTa}</p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            {monDau.mau.map((m) => (
              <li key={m.id} className="flex items-center gap-2.5 font-semibold">
                <i className="hat-mau" style={{ background: m.hex }} aria-hidden="true" />
                {m.ten}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bien pb-[clamp(64px,10vw,140px)]">
        <h2 className="mb-8">{t.buoc}</h2>
        <ol className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
          {t.cacBuoc.map((b, i) => (
            <li key={b.de} className="border-t-2 border-chu pt-4">
              <h3>
                {i + 1}. {b.de}
              </h3>
              <p className="mt-2 text-phu">{b.ta}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bien pb-[clamp(64px,10vw,140px)]">
        <div className="rounded-[var(--bo-hop)] bg-o px-6 py-10 lg:px-14 lg:py-16">
          <h2 className="max-w-[20ch]">{t.lamRieng}</h2>
          <p className="mt-4 mb-7 max-w-[52ch] text-[1.1rem] text-phu">{t.lamRiengTa}</p>
          <LienKet href="/lam-rieng" className="nut nut-son w-full sm:w-auto">
            {t.lamRiengNut}
          </LienKet>
        </div>
      </section>

      <section className="grid gap-8 bien pb-[clamp(64px,10vw,140px)] lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-[5vw]">
        <div>
          <h2>{t.nhua}</h2>
          <p className="mt-4 max-w-[38ch] text-phu">{t.nhuaTa}</p>
        </div>
        <BangNhua nn={nn} />
      </section>

      <section className="grid gap-8 bien pb-[clamp(64px,10vw,140px)] lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-[5vw]">
        <div>
          <h2>{t.hoiDap}</h2>
          <LienKet
            href="/hoi-dap"
            className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
          >
            {chuTrangTheo(nn).hoiDap.xemThem}
          </LienKet>
        </div>
        <HoiDap ds={hoi.filter((h) => h.trangChu)} />
      </section>
    </>
  );
}
