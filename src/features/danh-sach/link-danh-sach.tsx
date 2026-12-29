"use client";

import { useChu } from "@/shared/lib/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";
import { useDanhSach } from "./kho";

/** Chỉ hiện khi đã lưu ít nhất một món. */
export function LinkDanhSach({ className, onClick }: { className?: string; onClick?: () => void }) {
  const chu = useChu();
  const so = useDanhSach()?.length ?? 0;
  if (!so) return null;
  return (
    <LienKet href="/danh-sach" className={className} onClick={onClick}>
      {chu.danhSach.dem(so)}
    </LienKet>
  );
}
