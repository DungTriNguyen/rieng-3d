"use client";

import { useId, useState } from "react";
import type { MauNhua } from "@/domain/mon";
import { MocPhang, type KetQuaChu } from "@/features/thu-chu";
import { useChu } from "@/shared/lib/ngon-ngu";
import { baoLoiTen } from "./o-ten";

type Props = {
  so: number;
  ten: string;
  kq: KetQuaChu | undefined;
  mau: MauNhua;
  dsMau: MauNhua[];
  rieng: boolean;
  khongLo: boolean;
  /** Đang hiện tên ví dụ thì chỉ để xem. */
  viDu: boolean;
  doiMau: (id: string) => void;
  doiTen: (ten: string) => void;
};

/** Một người trong nhóm: hình soát tên, màu riêng, và chỗ sửa ngay khi tên chưa in được. */
export function DongTen({ so, ten, kq, mau, dsMau, rieng, khongLo, viDu, doiMau, doiTen }: Props) {
  const t = useChu().nhom;
  const id = useId();
  const [sua, datSua] = useState(ten);
  const loi = viDu ? "" : baoLoiTen(ten, kq, t);
  const chot = () => (sua.trim() ? doiTen(sua) : datSua(ten));
  return (
    <li className="dong-ten">
      <span className="text-phu tabular-nums" aria-hidden="true">
        {so}
      </span>
      <MocPhang chu={ten} mau={mau} phong={kq?.phong ?? "lon"} loi={Boolean(loi)} khongLo={khongLo} />
      {rieng && (
        <select
          className="o-nhap dong-ten-mau"
          aria-label={t.mauCua(ten)}
          value={mau.id}
          disabled={viDu}
          onChange={(e) => doiMau(e.target.value)}
        >
          {dsMau.map((m) => (
            <option key={m.id} value={m.id}>
              {m.ten}
            </option>
          ))}
        </select>
      )}
      {loi && (
        <div className="dong-ten-sua">
          <p id={id} className="break-words text-loi">
            {loi}
          </p>
          <input
            type="text"
            className="o-nhap"
            aria-label={t.suaTen(ten)}
            aria-describedby={id}
            aria-invalid
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="done"
            value={sua}
            onChange={(e) => datSua(e.target.value)}
            onBlur={chot}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              chot();
            }}
          />
        </div>
      )}
    </li>
  );
}
