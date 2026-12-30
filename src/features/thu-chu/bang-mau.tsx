"use client";

import type { MauNhua } from "@/domain/mon";
import { datMau, useMau } from "@/shared/lib/mau-khach";
import { useChu } from "@/shared/lib/ngon-ngu";

/** Các màu nhựa xếp thành dải ngang chồng lên nhau như các lớp in, dải đang chọn dày hơn. */
export function BangMau({ ds }: { ds: MauNhua[] }) {
  const t = useChu().thanhTen;
  const mau = useMau();
  const chon = ds.find((m) => m.id === mau)?.id ?? ds[0]!.id;
  return (
    <>
      <fieldset>
        <legend className="sr-only">{t.mau}</legend>
        <div className="bang-mau">
          {ds.map((m) => (
            <label key={m.id} style={{ background: m.hex, color: m.hexChu }}>
              <input type="radio" name="bang-mau" checked={chon === m.id} onChange={() => datMau(m.id)} />
              <span>{m.ten}</span>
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
