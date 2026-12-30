"use client";

import { SO_LUONG_TOI_DA } from "@/domain/gia";
import { useChu } from "@/shared/lib/ngon-ngu";
import { BieuTuong } from "./bieu-tuong";

/** Nút bớt, thêm số lượng. */
export function ChonSo({ nhan, so, dat }: { nhan: string; so: number; dat: (n: number) => void }) {
  const chu = useChu();
  return (
    <div role="group" aria-label={nhan} className="inline-flex items-center border-[1.5px] border-ke-dam">
      <button
        type="button"
        className="nut-tron"
        aria-label={chu.mon.bot}
        disabled={so <= 1}
        onClick={() => dat(so - 1)}
      >
        <BieuTuong ten="minus" className="size-5" />
      </button>
      <output className="min-w-8 text-center tabular-nums">{so}</output>
      <button
        type="button"
        className="nut-tron"
        aria-label={chu.mon.them}
        disabled={so >= SO_LUONG_TOI_DA}
        onClick={() => dat(so + 1)}
      >
        <BieuTuong ten="plus" className="size-5" />
      </button>
    </div>
  );
}
