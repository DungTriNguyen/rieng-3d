import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { ChonMauWeb } from "@/features/thu-chu";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { buocTrang, seoTrang } from "@/shared/lib/seo-trang";
import { Anh } from "@/shared/ui/anh";
import { BangNhua } from "@/shared/ui/bang-nhua";
import { HoiDap } from "@/shared/ui/hoi-dap";
import { KhungDoc, MucDoc } from "@/shared/ui/khung-doc";
import { LienKet } from "@/shared/ui/lien-ket";
import { NhanAnh } from "@/shared/ui/nhan-anh";

export const seo = (nn: NgonNgu) => seoTrang("mau-nhua", getKho(nn), nn);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const kho = getKho(nn);
  const [ds, hoi, nha] = await Promise.all([kho.dsMon(), kho.hoiDap(), kho.mon("can-nha-nho")]);
  const anh = nha?.anh[0];
  if (!nha || !anh) throw new Error("Trang màu nhựa cần ảnh món can-nha-nho");
  const chu = chuTheo(nn);
  const t = chuTrangTheo(nn).mauNhua;
  const dsMau = kho.dsMau();
  // Ở trang này ảnh là để xem màu, nên màu chưa chụp thì tô màu nhựa chứ không mượn ảnh màu khác.
  const coAnh = (id: string) => !anh.theoMau || anh.theoMau.some((a) => a.mau === id);
  const hinh = Object.fromEntries(
    dsMau.map((m) => [
      m.id,
      <span key={m.id} className="contents">
        {coAnh(m.id) ? (
          <>
            <Anh
              anh={anh}
              mau={m.id}
              trangTri
              sizes="(min-width: 1024px) 18vw, (min-width: 640px) 30vw, 46vw"
              className="absolute inset-0 size-full object-cover"
            />
            <NhanAnh anh={anh} mau={m.id} chu={chu} gon />
          </>
        ) : (
          <span className="absolute inset-0" style={{ background: m.hex }} />
        )}
      </span>,
    ]),
  );

  return (
    <KhungDoc nn={nn} buoc={buocTrang("mau-nhua", nn)} tieuDe={t.tieuDe} moDau={t.moDau}>
      <section className="mt-12 lg:mt-16">
        <h2 className="text-[clamp(1.35rem,2.2vw,1.9rem)]">{t.mauDe(dsMau.length)}</h2>
        <p className="mt-3 mb-6 max-w-[60ch] text-phu">{nha.demo ? t.mauTa : t.mauTaThat}</p>
        <ChonMauWeb ds={dsMau} hinh={hinh} />
      </section>
      <MucDoc de={t.loaiDe}>
        {t.loai.map((x) => (
          <p key={x}>{x}</p>
        ))}
        <BangNhua nn={nn} />
      </MucDoc>
      <MucDoc de={t.monDe} ta={t.khac}>
        <dl className="so-lieu">
          {t.bang.map(([loai]) => (
            <div key={loai} className="items-baseline">
              <dt>{loai}</dt>
              <dd className="flex flex-wrap gap-x-6">
                {ds
                  .filter((m) => m.nhua.includes(loai!))
                  .map((m) => (
                    <LienKet
                      key={m.slug}
                      href={`/mon/${m.slug}`}
                      className="inline-flex min-h-11 items-center underline underline-offset-4"
                    >
                      {m.ten}
                    </LienKet>
                  ))}
              </dd>
            </div>
          ))}
        </dl>
      </MucDoc>
      <MucDoc de={t.vanDe}>
        {t.van.map((x) => (
          <p key={x}>{x}</p>
        ))}
      </MucDoc>
      <MucDoc de={t.hoiDe}>
        <HoiDap ds={hoi.filter((h) => h.nhom === "nhua")} />
        <LienKet href="/mon" className="nut nut-son justify-self-start max-sm:w-full">
          {chu.chung.xemMon}
        </LienKet>
      </MucDoc>
    </KhungDoc>
  );
}
