import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { DanhSach } from "@/features/danh-sach";
import { AnhNho } from "@/features/mon";
import { chuTheo, chuTrangTheo } from "@/shared/config/chu-theo";
import { pageMetadata } from "@/shared/lib/seo";
import { DuongDan } from "@/shared/ui/duong-dan";

export async function seo(nn: NgonNgu) {
  return pageMetadata({
    nn,
    duong: "/danh-sach",
    tieuDe: chuTheo(nn).danhSach.ten,
    moTa: chuTrangTheo(nn).danhSach.moTa,
    anhChiaSe: "trang-chu",
    lenGoogle: false,
  });
}

export async function Trang({ nn }: { nn: NgonNgu }) {
  const chu = chuTheo(nn);
  const buoc = [
    { ten: chu.chung.trangChu, href: "/" },
    { ten: chu.danhSach.ten, href: "/danh-sach" },
  ];
  const mon = (await getKho(nn).dsMon()).filter((m) => m.trangThai === "nhan-dat");
  return (
    <div className="bien pt-3 pb-24">
      <DuongDan nn={nn} buoc={buoc} />
      <h1 className="mt-4 lg:mt-8">{chu.danhSach.ten}</h1>
      <p className="mt-3 max-w-[60ch] text-[1.1rem] text-phu">{chuTrangTheo(nn).danhSach.ta}</p>
      <DanhSach
        mon={mon
          .map((m) => [m, [...m.mau, ...m.mauHet]] as const)
          .map(([m, mau]) => ({
            slug: m.slug,
            ma: m.ma,
            ten: m.ten,
            gia: m.gia,
            bac: m.bac,
            giaTu: m.giaTu,
            kieu: m.kieu,
            mau: mau.map(({ id, ten }) => ({ id, ten })),
            mauHet: m.mauHet.map((x) => x.id),
            anh: Object.fromEntries(mau.map((x) => [x.id, <AnhNho key={x.id} mon={m} nn={nn} mau={x.id} />])),
          }))}
      />
    </div>
  );
}
