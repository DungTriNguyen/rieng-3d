"use client";

import type { ReactNode } from "react";
import type { MauNhua } from "@/domain/mon";
import { datMau, useMau } from "@/shared/lib/mau-khach";
import { useChu } from "@/shared/lib/ngon-ngu";

/** Các màu nhựa, bấm màu nào cả web theo màu đó. hinh: ảnh của từng màu theo mã, có thì vẽ thành thẻ ảnh. */
export function ChonMauWeb({ ds, hinh }: { ds: MauNhua[]; hinh?: Record<string, ReactNode> }) {
  const t = useChu().thanhTen;
  const mau = useMau();
  const chon = ds.find((m) => m.id === mau)?.id ?? ds[0]!.id;
  return (
    <>
      <fieldset>
        <legend className="sr-only">{t.mau}</legend>
        <div className={`grid grid-cols-2 gap-2 sm:grid-cols-3 ${hinh ? "sm:gap-4 lg:grid-cols-5" : ""}`}>
          {ds.map((m) => (
            <label
              key={m.id}
              className={`o-chon ${hinh ? "flex-col flex-nowrap items-stretch overflow-hidden p-0" : "justify-start"}`}
            >
              {hinh && <span className="relative block aspect-[4/3]">{hinh[m.id]}</span>}
              <span className={`flex items-center gap-2 ${hinh ? "px-3 py-2.5" : ""}`}>
                <i className="hat-mau" style={{ background: m.hex }} aria-hidden="true" />
                <span className="font-semibold">{m.ten}</span>
              </span>
              <input
                type="radio"
                name="mau-nhua"
                aria-label={m.ten}
                checked={chon === m.id}
                onChange={() => datMau(m.id)}
              />
            </label>
          ))}
        </div>
      </fieldset>
      <button
        type="button"
        className="mt-3 min-h-11 underline underline-offset-4"
        disabled={chon === ds[0]!.id}
        onClick={() => datMau("")}
      >
        {t.veMau}
      </button>
    </>
  );
}
