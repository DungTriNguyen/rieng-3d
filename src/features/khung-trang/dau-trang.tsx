import type { DipDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { NutDanhSach } from "@/features/danh-sach";
import { NutNhan } from "@/features/nhan-tin";
import { thuongHieu } from "@/shared/config/brand";
import { chuTheo } from "@/shared/config/chu-theo";
import { chuTrangTin, TRANG_MENU, type TrangThongTin } from "@/shared/config/trang-thong-tin";
import { Logo } from "@/shared/ui/logo";
import { LienKet } from "@/shared/ui/lien-ket";
import { DauNoi, ThanhMuc } from "./dau-noi";
import { ThucDon } from "./thuc-don";

/** Các trang trên thanh đầu trang của máy tính. Trang còn lại nằm ở thực đơn điện thoại và chân trang. */
const TREN_THANH: TrangThongTin[] = ["dat-nhom", "lam-rieng", "cach-dat", "hoi-dap"];

/**
 * Đầu trang theo bộ nhận diện: logo lớn, menu ở giữa, bên phải là danh sách và nút nhắn shop.
 * Đổi ngôn ngữ, đổi sáng tối nằm ở chân trang và thực đơn.
 */
export function DauTrang({ nn, dip }: { nn: NgonNgu; dip: DipDayDu[] }) {
  const chu = chuTheo(nn);
  const tatCa = { ten: chu.chung.tatCaMon, href: "/mon" };
  const trang = (ds: TrangThongTin[]) => ds.map((t) => ({ ten: chuTrangTin(t, nn).ten, href: `/${t}` }));
  return (
    <DauNoi>
      <LienKet
        href="/"
        aria-label={`${thuongHieu.ten}, ${chu.chung.trangChu.toLowerCase()}`}
        className="mr-auto inline-flex min-h-11 items-center lg:mr-0"
      >
        <Logo className="h-9 w-auto lg:h-[46px]" />
      </LienKet>
      <ThanhMuc ten={chu.chung.dieuHuong} ds={[tatCa, ...trang(TREN_THANH)]} />
      <div className="flex items-center gap-1 lg:gap-3 lg:justify-self-end">
        <NutDanhSach />
        <NutNhan className="nut nut-son hidden min-h-11 px-[18px] py-2 lg:inline-flex">{chu.chung.nhanShop}</NutNhan>
        <ThucDon
          mon={[tatCa, ...dip.map((d) => ({ ten: d.ten, href: `/chu-de/${d.slug}` }))]}
          trang={trang(TRANG_MENU)}
        />
      </div>
    </DauNoi>
  );
}
