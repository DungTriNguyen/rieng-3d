import { hienGia, hienSoNgay } from "@/domain/gia";
import type { AnhDayDu, MonDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { chuTheo } from "@/shared/config/chu-theo";
import { Anh } from "@/shared/ui/anh";
import { NhanAnh } from "@/shared/ui/nhan-anh";
import { LienKet } from "@/shared/ui/lien-ket";

type Props = {
  mon: MonDayDu;
  /** Ảnh khác cho ô lớn, không có thì dùng ảnh đầu của món. */
  anh?: AnhDayDu;
  nn: NgonNgu;
  sizes?: string;
  className?: string;
  /** Tỉ lệ khung ảnh, đổi theo chỗ đặt thẻ. */
  khung?: string;
  cap?: "h2" | "h3";
};

const SIZES = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 50vw";

export function TheMon({
  mon,
  nn,
  anh = mon.anh[0]!,
  sizes = SIZES,
  className = "",
  khung = "aspect-square",
  cap: Cap = "h3",
}: Props) {
  const chu = chuTheo(nn);
  const sapCo = mon.trangThai === "sap-co";
  return (
    <LienKet href={`/mon/${mon.slug}`} className={`the-mon group ${className}`}>
      <span className={`the-anh ${khung}`}>
        <Anh anh={anh} sizes={sizes} className="absolute inset-0 size-full object-cover" />
        <NhanAnh anh={anh} the chu={chu} />
      </span>
      <span className="the-tin">
        <Cap className="the-ten">{mon.ten}</Cap>
        <b className="font-semibold whitespace-nowrap tabular-nums">{hienGia(mon, nn)}</b>
        <span className="text-[.95rem] text-phu">
          {sapCo
            ? `${chu.chung.sapCo}, ${chu.chung.giaDuKien.toLowerCase()}`
            : chu.chung.lamTrong(hienSoNgay(mon.soNgay, nn))}
        </span>
      </span>
    </LienKet>
  );
}
