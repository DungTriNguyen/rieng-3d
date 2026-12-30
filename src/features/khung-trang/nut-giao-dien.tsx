"use client";

import { useEffect, useSyncExternalStore } from "react";
import { mauTrinhDuyet } from "@/shared/config/brand";
import { datGiaoDien, docGiaoDien, theoDoiGiaoDien } from "@/shared/lib/giao-dien";
import { useChu } from "@/shared/lib/ngon-ngu";
import { BieuTuong } from "@/shared/ui/bieu-tuong";

/** Nút đổi sáng tối. Hình mặt trời, mặt trăng do CSS chọn nên đúng ngay từ lúc trang vừa hiện. */
export function NutGiaoDien({ className }: { className?: string }) {
  const gd = useSyncExternalStore(theoDoiGiaoDien, docGiaoDien, () => "sang" as const);
  const sangKia = gd === "sang" ? "toi" : "sang";
  const ten = useChu().chung.doiGiaoDien[sangKia];

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", mauTrinhDuyet[gd]);
  }, [gd]);

  return (
    <button type="button" className={className} aria-label={ten} title={ten} onClick={() => datGiaoDien(sangKia)}>
      <BieuTuong ten="moon" className="size-6 toi:hidden" />
      <BieuTuong ten="sun" className="hidden size-6 toi:block" />
    </button>
  );
}
