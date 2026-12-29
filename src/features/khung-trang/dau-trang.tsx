import type { DipDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { ThongBaoDip } from "@/features/chu-de";
import { LinkDanhSach } from "@/features/danh-sach";
import { NutNhan } from "@/features/nhan-tin";
import { thuongHieu } from "@/shared/config/brand";
import { chuTheo } from "@/shared/config/chu-theo";
import { chuTrangTin, TRANG_MENU } from "@/shared/config/trang-thong-tin";
import { Logo } from "@/shared/ui/logo";
import { LienKet } from "@/shared/ui/lien-ket";
import { NutGiaoDien } from "./nut-giao-dien";
import { NutNgonNgu } from "./nut-ngon-ngu";
import { ThucDon } from "./thuc-don";

/** Số dịp trên thanh đầu trang của máy tính. Các dịp còn lại nằm ở trang chủ và chân trang. */
const SO_DIP = 3;

export function DauTrang({ nn, dip, banMau }: { nn: NgonNgu; dip: DipDayDu[]; banMau: boolean }) {
  const chu = chuTheo(nn);
  const mon = [
    { ten: chu.chung.tatCaMon, href: "/mon" },
    ...dip.map((d) => ({ ten: d.ten, href: `/chu-de/${d.slug}` })),
  ];
  const trang = TRANG_MENU.map((t) => ({ ten: chuTrangTin(t, nn).ten, href: `/${t}` }));
  const lk = "border-b-[1.5px] border-transparent py-2.5 whitespace-nowrap hover:border-chu";
  return (
    <>
      <ThongBaoDip
        banMau={banMau}
        ds={dip.map(({ slug, ten, thuTu, ngayLe, moTu, hanDat }) => ({ slug, ten, thuTu, ngayLe, moTu, hanDat }))}
      />
      <header className="sticky top-0 z-30 flex h-(--cao-dau) items-center gap-2 bg-nen bien text-chu lg:gap-[clamp(16px,3vw,44px)]">
        <LienKet
          href="/"
          aria-label={`${thuongHieu.ten}, ${chu.chung.trangChu.toLowerCase()}`}
          className="inline-flex min-h-11 items-center"
        >
          <Logo className="h-7 w-auto lg:h-8" />
        </LienKet>
        <nav aria-label={chu.chung.dieuHuong} className="mr-auto hidden gap-[clamp(14px,1.8vw,28px)] lg:flex">
          {[...mon.slice(0, 1 + SO_DIP), ...trang.slice(0, 2)].map((m) => (
            <LienKet key={m.href} href={m.href} className={lk}>
              {m.ten}
            </LienKet>
          ))}
        </nav>
        <LinkDanhSach className={`${lk} hidden lg:inline`} />
        <div className="ml-auto flex lg:ml-0">
          <NutNgonNgu gon className="nut-tron hidden text-[.95rem] font-semibold lg:inline-grid" />
          <NutGiaoDien className="nut-tron" />
        </div>
        <NutNhan className="nut nut-son min-h-11 px-4 py-2">{chu.chung.nhanShop}</NutNhan>
        <ThucDon mon={mon} trang={trang} />
      </header>
    </>
  );
}
