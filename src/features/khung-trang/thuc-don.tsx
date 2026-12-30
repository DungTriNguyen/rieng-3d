"use client";

import { useRef } from "react";
import { LinkDanhSach } from "@/features/danh-sach";
import { useChu } from "@/shared/lib/ngon-ngu";
import { BieuTuong } from "@/shared/ui/bieu-tuong";
import { Logo } from "@/shared/ui/logo";
import { LienKet } from "@/shared/ui/lien-ket";
import { NutNhan } from "@/features/nhan-tin";
import { NutGiaoDien } from "./nut-giao-dien";
import { NutNgonNgu } from "./nut-ngon-ngu";

export type Muc = { ten: string; href: string };

/** Thực đơn toàn màn hình trên điện thoại. Chọn xong thì tự đóng. */
export function ThucDon({ mon, trang }: { mon: Muc[]; trang: Muc[] }) {
  const chu = useChu();
  const hop = useRef<HTMLDialogElement>(null);
  const dong = () => hop.current?.close();
  return (
    <>
      <button
        type="button"
        className="nut-tron -mr-2.5 lg:hidden"
        aria-label={chu.chung.moMenu}
        onClick={() => hop.current?.showModal()}
      >
        <BieuTuong ten="list" className="size-7" />
      </button>
      <dialog
        ref={hop}
        aria-label={chu.chung.menu}
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto overscroll-contain bg-nen text-chu"
      >
        <div className="flex h-(--cao-dau) items-center justify-between bien">
          <Logo className="h-9 w-auto" />
          <button type="button" className="nut-tron -mr-2.5" aria-label={chu.chung.dong} onClick={dong}>
            <BieuTuong ten="x" className="size-7" />
          </button>
        </div>
        <ul className="bien">
          {mon.map((m) => (
            <li key={m.href}>
              <LienKet
                href={m.href}
                onClick={dong}
                className="block border-b border-ke py-3 chu-de-muc text-[1.5rem] leading-tight"
              >
                {m.ten}
              </LienKet>
            </li>
          ))}
        </ul>
        <LinkDanhSach
          onClick={dong}
          className="mx-(--le) flex min-h-14 items-center border-b border-ke text-[1.15rem] font-semibold"
        />
        <ul aria-label={chu.chung.giupDo} className="grid grid-cols-2 gap-x-6 bien py-6">
          {trang.map((m) => (
            <li key={m.href}>
              <LienKet href={m.href} onClick={dong} className="flex min-h-12 items-center text-[1.1rem]">
                {m.ten}
              </LienKet>
            </li>
          ))}
        </ul>
        <div className="grid gap-3 bien pb-10">
          <NutNhan className="nut nut-son w-full">{chu.chung.nhanShop}</NutNhan>
          <div className="grid grid-cols-2 gap-3">
            <NutNgonNgu className="nut nut-vien" />
            <NutGiaoDien className="nut nut-vien" />
          </div>
        </div>
      </dialog>
    </>
  );
}
