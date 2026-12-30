"use client";

import type { ReactNode, Ref } from "react";
import { NHOM_TOI_DA, tenTrung } from "@/domain/nhom";
import { phanTramThua, type KetQuaChu } from "@/features/thu-chu";
import { useChu } from "@/shared/lib/ngon-ngu";
import type { Chu } from "@/shared/config/chu-giao-dien";
import { suaNhom, xoaNhom } from "./kho";

export const baoLoiTen = (ten: string, kq: KetQuaChu | undefined, t: Chu["nhom"]): string =>
  !kq?.loi ? "" : kq.loi.loai === "ky-tu" ? t.saiKyTu(ten, kq.loi.kyTu.join(" ")) : t.saiDai(ten, phanTramThua(kq.day));

type Props = {
  o?: Ref<HTMLTextAreaElement>;
  tho: string;
  ten: string[];
  du: number;
  kq: KetQuaChu[] | null;
  viDu: readonly string[];
  children?: ReactNode;
};

/** Ô dán danh sách và các câu báo. Tên quá dài thì chỉ ra từng tên, không tự cắt. */
export function OTen({ o, tho, ten, du, kq, viDu, children }: Props) {
  const t = useChu().nhom;
  const sai = ten.flatMap((x, i) => baoLoiTen(x, kq?.[i], t) || []);
  return (
    <div className="grid content-start gap-3">
      <label className="grid gap-2 font-semibold">
        {t.nhan}
        <textarea
          ref={o}
          className="o-nhap min-h-[9.5rem] resize-y leading-relaxed"
          value={tho}
          placeholder={viDu.join("\n")}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={sai.length > 0 || du > 0}
          aria-describedby="nhom-bao"
          onChange={(e) => suaNhom({ tho: e.target.value })}
        />
      </label>
      <div id="nhom-bao" role="status" className="grid gap-1 text-[.95rem] text-phu">
        <p>{ten.length === 0 ? t.huongDan : t.dem(ten.length)}</p>
        {du > 0 && <p className="text-loi">{t.qua(NHOM_TOI_DA, du)}</p>}
        {sai.map((s, i) => (
          <p key={i} className="break-words text-loi">
            {s}
          </p>
        ))}
        {tenTrung(ten).map((x) => (
          <p key={x.ten} className="break-words">
            {t.trung(x.ten, x.so)}
          </p>
        ))}
      </div>
      {tho && (
        <button
          type="button"
          className="min-h-11 justify-self-start text-[.95rem] underline underline-offset-4"
          onClick={xoaNhom}
        >
          {t.xoa}
        </button>
      )}
      {children}
    </div>
  );
}
