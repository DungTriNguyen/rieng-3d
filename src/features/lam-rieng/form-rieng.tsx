"use client";

import { useState, type FormEvent } from "react";
import { CO_SAN, soanTinRieng, type YeuCauRieng } from "@/domain/tin-nhan";
import { moNhanTin } from "@/features/nhan-tin";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";

const TRONG: YeuCauRieng = { mon: "", chu: "", co: "", soLuong: "", ngay: "", coSan: null };

/** Vài ô để khách khỏi quên thông tin. Web chỉ ghép thành lời nhắn, không gửi đi đâu. */
export function FormRieng() {
  const [y, datY] = useState(TRONG);
  const nn = useNn();
  const t = useChu().lamRieng;
  const o = (ten: Exclude<keyof YeuCauRieng, "coSan">) => ({
    name: ten,
    value: y[ten],
    onChange: (e: { target: { value: string } }) => datY((cu) => ({ ...cu, [ten]: e.target.value })),
    className: "o-nhap",
  });
  const gui = (e: FormEvent) => {
    e.preventDefault();
    moNhanTin(soanTinRieng(y, nn));
  };
  const nhan = "grid content-start gap-2 text-[.95rem] font-semibold";

  return (
    <form onSubmit={gui} className="grid gap-5 sm:grid-cols-2">
      <label className={`${nhan} sm:col-span-2`}>
        {t.mon}
        <textarea rows={3} maxLength={400} placeholder={t.monVd} {...o("mon")} />
      </label>
      <label className={`${nhan} sm:col-span-2`}>
        {t.chuKhac}
        <input type="text" maxLength={120} autoComplete="off" placeholder={t.chuKhacVd} {...o("chu")} />
      </label>
      <label className={nhan}>
        {t.co}
        <input type="text" maxLength={60} autoComplete="off" placeholder={t.coVd} {...o("co")} />
      </label>
      <label className={nhan}>
        {t.soLuong}
        <input type="text" inputMode="numeric" maxLength={20} autoComplete="off" placeholder="1" {...o("soLuong")} />
      </label>
      <label className={nhan}>
        {t.ngay}
        <input type="date" {...o("ngay")} />
      </label>
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-[.95rem] font-semibold">{t.coSan}</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CO_SAN.map((k) => (
            <label key={k} className="o-chon">
              <input
                type="radio"
                name="coSan"
                checked={y.coSan === k}
                onChange={() => datY((cu) => ({ ...cu, coSan: k }))}
              />
              <span>{t.coSanMuc[k]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:col-span-2 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-5">
        <button type="submit" className="nut nut-son">
          {t.gui}
        </button>
        <p className="text-[.95rem] text-phu">{t.guiTa}</p>
      </div>
    </form>
  );
}
