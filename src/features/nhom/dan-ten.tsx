"use client";

import { useMemo, useRef, useState } from "react";
import type { MauNhua } from "@/domain/mon";
import { NHOM_TOI_DA, soanTinNhom, tachDanhSach, tenTrung } from "@/domain/nhom";
import { moNhanTin } from "@/features/nhan-tin";
import { MocPhang, phanTramThua, useXetNhieu, xetTruocKhiGui, type VungCuaMon } from "@/features/thu-chu";
import { useMau } from "@/shared/lib/mau-khach";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";

type Props = {
  mon: { ten: string; ma: string; gia: number; khac: VungCuaMon };
  ds: MauNhua[];
  /** Tên đặt ra để khách thấy trước hình, chưa dán gì thì hiện. */
  viDu: readonly string[];
};

/** Dán danh sách tên, ra một dãy móc khóa phẳng. Tên quá dài thì chỉ ra từng tên, không tự cắt, chưa cho gửi. */
export function DanTen({ mon, ds, viDu }: Props) {
  const nn = useNn();
  const chu = useChu();
  const t = chu.nhom;
  const maMau = useMau();
  const mau = ds.find((m) => m.id === maMau) ?? ds[0]!;
  const [tho, datTho] = useState("");
  const o = useRef<HTMLTextAreaElement>(null);
  const { ten, du } = useMemo(() => tachDanhSach(tho), [tho]);
  const hien = ten.length ? ten : viDu;
  const kq = useXetNhieu(hien, mon.khac);
  const sai = ten.flatMap((x, i) => {
    const l = kq?.[i]?.loi;
    if (!l) return [];
    return [{ i, chu: l.loai === "ky-tu" ? t.saiKyTu(x, l.kyTu.join(" ")) : t.saiDai(x, phanTramThua(kq[i]!.day)) }];
  });
  const trung = tenTrung(ten);

  const gui = async () => {
    const loi = await Promise.all(ten.map((x) => xetTruocKhiGui(x, mon.khac)));
    if (!ten.length || du || loi.some(Boolean)) return o.current?.focus();
    moNhanTin(soanTinNhom(mon, ten, mau.ten, nn));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-[5vw]">
      <div className="grid content-start gap-3">
        <label className="grid gap-2 font-semibold">
          {t.nhan}
          <textarea
            ref={o}
            className="o-nhap min-h-[9.5rem] resize-y leading-relaxed"
            value={tho}
            placeholder={viDu.join("\n")}
            spellCheck={false}
            aria-invalid={sai.length > 0 || du > 0}
            aria-describedby="nhom-bao"
            onChange={(e) => datTho(e.target.value)}
          />
        </label>
        <div id="nhom-bao" role="status" className="grid gap-1 text-[.95rem] text-phu">
          {ten.length === 0 ? <p>{t.huongDan}</p> : <p>{t.dem(ten.length)}</p>}
          {du > 0 && <p className="text-loi">{t.qua(NHOM_TOI_DA, du)}</p>}
          {sai.map((s) => (
            <p key={s.i} className="break-words text-loi">
              {s.chu}
            </p>
          ))}
          {trung.map((x) => (
            <p key={x.ten} className="break-words">
              {t.trung(x.ten, x.so)}
            </p>
          ))}
        </div>
        <button type="button" className="nut nut-son w-full sm:w-auto sm:justify-self-start" onClick={gui}>
          {t.gui}
        </button>
      </div>
      <figure className="min-w-0">
        <ul className="flex max-h-[26rem] flex-wrap content-start gap-2.5 overflow-y-auto lg:gap-3" tabIndex={0}>
          {hien.map((x, i) => (
            <li key={`${i}-${x}`} className="max-w-full">
              <MocPhang chu={x} mau={mau} phong={kq?.[i]?.phong ?? "lon"} loi={Boolean(kq?.[i]?.loi)} />
            </li>
          ))}
        </ul>
        <figcaption className="mt-3 text-[.95rem] text-phu">{ten.length ? t.hinh : t.hinhViDu}</figcaption>
      </figure>
    </div>
  );
}
