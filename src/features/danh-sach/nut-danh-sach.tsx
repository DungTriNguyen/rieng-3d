"use client";

import { useChu } from "@/shared/lib/ngon-ngu";
import { BieuTuong } from "@/shared/ui/bieu-tuong";
import { LienKet } from "@/shared/ui/lien-ket";
import { useDanhSach } from "./kho";

/** Hình danh sách trên đầu trang, kèm số món đã lưu. */
export function NutDanhSach() {
  const { ten, dem } = useChu().danhSach;
  const so = useDanhSach()?.length ?? 0;
  const goi = so ? dem(so) : ten;
  return (
    <LienKet href="/danh-sach" className="nut-tron relative" title={goi}>
      <span className="sr-only">{goi}</span>
      <BieuTuong ten="list-bullets" className="size-6" />
      {so > 0 && (
        <span className="so-luu" aria-hidden="true">
          {so}
        </span>
      )}
    </LienKet>
  );
}
