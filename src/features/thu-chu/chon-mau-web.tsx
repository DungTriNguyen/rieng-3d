"use client";

import type { MauNhua } from "@/domain/mon";
import { datMau, useMau } from "@/shared/lib/mau-khach";
import { useChu } from "@/shared/lib/ngon-ngu";

/** Các màu nhựa đang có, bấm màu nào cả web theo màu đó. */
export function ChonMauWeb({ ds }: { ds: MauNhua[] }) {
  const t = useChu().thanhTen;
  const mau = useMau();
  const chon = ds.find((m) => m.id === mau)?.id ?? ds[0]!.id;
  return (
    <>
      <fieldset>
        <legend className="sr-only">{t.mau}</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {ds.map((m) => (
            <label key={m.id} className="o-chon justify-start">
              <input type="radio" name="mau-nhua" checked={chon === m.id} onChange={() => datMau(m.id)} />
              <i className="hat-mau" style={{ background: m.hex }} aria-hidden="true" />
              <span className="font-semibold">{m.ten}</span>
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
