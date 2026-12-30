"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { tachNgonNgu } from "@/domain/ngon-ngu";
import { useChu } from "@/shared/lib/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";
import { NutNhan } from "./nut-nhan";

/** Thanh đáy trên điện thoại, hiện sau khi khách cuộn qua màn đầu. Trang đã có nút chính hoặc có thanh tên và màu thì ẩn. */
export function ThanhDay() {
  const chu = useChu();
  const { duong } = tachNgonNgu(usePathname());
  const moc = useRef<HTMLDivElement>(null);
  const [qua, datQua] = useState(false);
  const an = /^\/(|mon|danh-sach|lam-rieng|(mon|xem)\/.+)$/.test(duong);

  useEffect(() => {
    if (an || !moc.current) return;
    const io = new IntersectionObserver(([e]) =>
      datQua(Boolean(e && !e.isIntersecting && e.boundingClientRect.top < 0)),
    );
    io.observe(moc.current);
    return () => io.disconnect();
  }, [an, duong]);

  if (an) return null;
  return (
    <>
      <div ref={moc} aria-hidden="true" className="absolute top-[90svh] h-px w-px" />
      <div className="thanh-day" data-hien={qua} inert={!qua}>
        <LienKet href="/mon" className="nut nut-vien flex-1">
          {chu.chung.xemMon}
        </LienKet>
        <NutNhan className="nut nut-son flex-1">{chu.chung.nhanShop}</NutNhan>
      </div>
    </>
  );
}
