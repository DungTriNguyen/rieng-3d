"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";
import { tachNgonNgu } from "@/domain/ngon-ngu";
import { useKhongThay } from "@/shared/lib/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";
import type { Muc } from "./thuc-don";

const theoCuon = (goi: () => void) => {
  addEventListener("scroll", goi, { passive: true });
  return () => removeEventListener("scroll", goi);
};

/** Trang chủ: đầu trang trong suốt nằm trên ảnh dãy nhà, cuộn xuống thì có nền. Trang khác luôn có nền. */
export function DauNoi({ children }: { children: ReactNode }) {
  const { duong } = tachNgonNgu(usePathname());
  const khongThay = useKhongThay();
  const trangChu = duong === "/" && !khongThay;
  const daCuon = useSyncExternalStore(
    theoCuon,
    () => scrollY > 24,
    () => false,
  );
  return (
    <header className={`dau-trang ${trangChu ? "dau-noi" : ""} ${trangChu && !daCuon ? "luon-sang" : "co-nen"}`}>
      {children}
    </header>
  );
}

/** Menu giữa đầu trang. Vạch dưới chữ mang màu khách chọn, nằm sẵn ở trang đang mở. */
export function ThanhMuc({ ten, ds }: { ten: string; ds: Muc[] }) {
  const { duong } = tachNgonNgu(usePathname());
  return (
    <nav aria-label={ten} className="thanh-muc">
      {ds.map((m) => (
        <LienKet key={m.href} href={m.href} aria-current={duong === m.href ? "page" : undefined}>
          {m.ten}
        </LienKet>
      ))}
    </nav>
  );
}
