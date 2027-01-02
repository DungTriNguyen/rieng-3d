import { hienGia, hienSoNgay } from "@/domain/gia";
import type { MonDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { chuTheo } from "@/shared/config/chu-theo";
import { Anh } from "@/shared/ui/anh";
import { NhanAnh } from "@/shared/ui/nhan-anh";
import { LienKet } from "@/shared/ui/lien-ket";

export function AnhNho({ mon, nn, mau }: { mon: MonDayDu; nn: NgonNgu; mau?: string }) {
  return (
    <span className="the-anh aspect-square w-[124px]">
      <Anh anh={mon.anh[0]!} mau={mau} sizes="124px" trangTri className="absolute inset-0 size-full object-cover" />
      <NhanAnh anh={mon.anh[0]!} mau={mau} gon chu={chuTheo(nn)} />
    </span>
  );
}

/** Món nằm trong bài viết: ảnh nhỏ, tên, giá trên một dòng. */
export function DongMon({ ds, nn }: { ds: MonDayDu[]; nn: NgonNgu }) {
  return (
    <ul>
      {ds.map((m) => (
        <li key={m.slug} className="border-t border-ke last:border-b">
          <LienKet href={`/mon/${m.slug}`} className="grid grid-cols-[124px_1fr] items-center gap-x-5 py-4">
            <AnhNho mon={m} nn={nn} />
            <span className="grid gap-1">
              <b className="chu-de-muc text-[1.1rem] leading-tight">{m.ten}</b>
              <span className="font-semibold tabular-nums">{hienGia(m, nn)}</span>
              <span className="text-[.95rem] text-phu">{chuTheo(nn).chung.lamTrong(hienSoNgay(m.soNgay, nn))}</span>
            </span>
          </LienKet>
        </li>
      ))}
    </ul>
  );
}
