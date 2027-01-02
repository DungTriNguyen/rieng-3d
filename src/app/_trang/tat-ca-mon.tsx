import { trangChungLenGoogle } from "@/domain/len-google";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { conAnhMuon } from "@/domain/mon";
import { getKho } from "@/data";
import { LocMon, TheMon } from "@/features/mon";
import { ThanhTen } from "@/features/thu-chu";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { JsonLd } from "@/shared/lib/json-ld";
import { danhSachLd, duongDanLd, pageMetadata } from "@/shared/lib/seo";
import { DuongDan } from "@/shared/ui/duong-dan";

export async function seo(nn: NgonNgu) {
  const ds = await getKho(nn).dsMon();
  return pageMetadata({
    nn,
    duong: "/mon",
    ...chuTrangTheo(nn).tatCaMon,
    anhChiaSe: `mon-${ds[0]!.slug}`,
    lenGoogle: trangChungLenGoogle(ds),
  });
}

export async function Trang({ nn }: { nn: NgonNgu }) {
  const chu = chuTheo(nn);
  const buoc = [
    { ten: chu.chung.trangChu, href: "/" },
    { ten: chu.chung.tatCaMon, href: "/mon" },
  ];
  const [ds, dip] = await Promise.all([getKho(nn).dsMon(), getKho(nn).dsDip()]);
  const nhanTruoc = [...ds].sort((a, b) => Number(b.trangThai === "nhan-dat") - Number(a.trangThai === "nhan-dat"));
  return (
    <div className="bien pt-3 pb-24">
      <JsonLd data={duongDanLd(buoc, nn)} />
      <JsonLd data={danhSachLd(nhanTruoc, nn)} />
      <DuongDan nn={nn} buoc={buoc} />
      <h1 className="mt-4 lg:mt-8">{chu.mon.dsTieuDe}</h1>
      <p className="mt-3 max-w-[60ch] text-[1.1rem] text-phu">
        {chu.mon.dsTa} {conAnhMuon(ds) && chu.chung.mauAnhXemThu}
      </p>
      <ThanhTen ds={getKho(nn).dsMau()} />
      <LocMon
        dip={dip.map((d) => ({ slug: d.slug, ten: d.ten }))}
        ds={nhanTruoc.map((m) => ({
          slug: m.slug,
          dip: m.dip,
          gia: m.gia,
          ngay: m.soNgay[1],
          the: <TheMon mon={m} nn={nn} cap="h2" />,
        }))}
      />
    </div>
  );
}
