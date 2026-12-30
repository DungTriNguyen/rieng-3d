import { NHOM_HOI } from "@/domain/dieu-khoan";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { NutNhan } from "@/features/nhan-tin";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { buocTrang, seoTrang } from "@/shared/lib/seo-trang";
import { BangNhua } from "@/shared/ui/bang-nhua";
import { HoiDap } from "@/shared/ui/hoi-dap";
import { KhungDoc, MucDoc } from "@/shared/ui/khung-doc";

export const seo = (nn: NgonNgu) => seoTrang("hoi-dap", getKho(nn), nn);

export async function Trang({ nn }: { nn: NgonNgu }) {
  const hoi = await getKho(nn).hoiDap();
  const chu = chuTheo(nn);
  const t = chuTrangTheo(nn).hoiDap;
  return (
    <KhungDoc nn={nn} buoc={buocTrang("hoi-dap", nn)} tieuDe={t.tieuDe} moDau={t.moDau}>
      {NHOM_HOI.map((n) => (
        <MucDoc key={n} de={t.nhom[n]}>
          <HoiDap ds={hoi.filter((h) => h.nhom === n)} />
          {n === "nhua" && (
            <div className="mt-6">
              <h3 className="mb-2">{chu.trangChu.nhua}</h3>
              <BangNhua nn={nn} />
            </div>
          )}
        </MucDoc>
      ))}
      <NutNhan className="nut nut-son mt-12 max-sm:w-full">{chu.chung.nhanShop}</NutNhan>
    </KhungDoc>
  );
}
