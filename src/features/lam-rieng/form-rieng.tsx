"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  CANH,
  CHIU_LUC,
  CO_SAN,
  DON_VI,
  NOI_DE,
  soanTinRieng,
  xetRieng,
  type Canh,
  type YeuCauRieng,
} from "@/domain/lam-rieng";
import { soThapPhan } from "@/domain/so";
import { moNhanTin } from "@/features/nhan-tin";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { HinhDo } from "./hinh-do";

const TRONG: YeuCauRieng = {
  mon: "",
  chu: "",
  dai: "",
  rong: "",
  cao: "",
  donVi: "cm",
  noiDe: null,
  chiuLuc: null,
  soLuong: "",
  ngay: "",
  tamGia: "",
  coSan: null,
};
type OChu = Exclude<keyof YeuCauRieng, "coSan" | "noiDe" | "chiuLuc" | "donVi">;

type NhomChonProps<T extends string> = {
  de: string;
  ten: string;
  ds: readonly T[];
  nhan: Record<T, string>;
  chon: T | null;
  dat: (x: T) => void;
  cot: string;
  moTa?: string;
};

function NhomChon<T extends string>({ de, ten, ds, nhan, chon, dat, cot, moTa }: NhomChonProps<T>) {
  return (
    <fieldset className="sm:col-span-2" aria-describedby={moTa}>
      <legend className="mb-2 text-[.95rem] font-semibold">{de}</legend>
      <div className={`grid gap-2 ${cot}`}>
        {ds.map((k) => (
          <label key={k} className="o-chon">
            <input type="radio" name={ten} checked={chon === k} onChange={() => dat(k)} />
            <span>{nhan[k]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Hỏi đủ để shop báo giá được ngay. Web chỉ ghép thành lời nhắn, không gửi đi đâu. */
export function FormRieng({ canhDaiNhatMm }: { canhDaiNhatMm: number }) {
  const [y, datY] = useState(TRONG);
  const form = useRef<HTMLFormElement>(null);
  const nn = useNn();
  const t = useChu().lamRieng;
  const xet = xetRieng(y, canhDaiNhatMm);
  const sua = (moi: Partial<YeuCauRieng>) => datY((cu) => ({ ...cu, ...moi }));
  const o = (ten: OChu) => ({
    name: ten,
    value: y[ten],
    onChange: (e: { target: { value: string } }) => sua({ [ten]: e.target.value }),
    className: "o-nhap",
  });
  const gui = (e: FormEvent) => {
    e.preventDefault();
    const vuong: string | undefined =
      xet.saiCanh[0] ?? (xet.tuChoi[0] && (xet.tuChoi[0] === "nong" ? "noiDe" : "chiuLuc"));
    if (vuong)
      return form.current?.querySelector<HTMLElement>(`[name="${vuong}"]:is(:checked, [type="text"])`)?.focus();
    moNhanTin(soanTinRieng(y, nn));
  };
  const nhan = "grid content-start gap-2 text-[.95rem] font-semibold";
  const oCanh = (k: Canh) => (
    <label key={k} className={nhan}>
      {t.canh[k]}
      <input
        type="text"
        inputMode="decimal"
        maxLength={7}
        autoComplete="off"
        aria-invalid={xet.saiCanh.includes(k)}
        aria-describedby="bao-co"
        {...o(k)}
      />
    </label>
  );

  return (
    <form ref={form} onSubmit={gui} className="grid gap-6 sm:grid-cols-2">
      <label className={`${nhan} sm:col-span-2`}>
        {t.mon}
        <textarea rows={3} maxLength={400} placeholder={t.monVd} {...o("mon")} />
      </label>
      <fieldset className="grid gap-4 sm:col-span-2">
        <legend className="mb-2 text-[.95rem] font-semibold">
          {t.kichThuoc} <span className="font-normal text-phu">({t.canhVd})</span>
        </legend>
        <HinhDo canh={t.canh} chuThich={t.hinhDo} />
        <div className="grid grid-cols-3 gap-2 sm:gap-4">{CANH.map(oCanh)}</div>
        <div role="radiogroup" aria-label={t.donVi} className="grid grid-cols-2 gap-2 sm:max-w-60">
          {DON_VI.map((d) => (
            <label key={d} className="o-chon">
              <input type="radio" name="donVi" checked={y.donVi === d} onChange={() => sua({ donVi: d })} />
              <span>{d}</span>
            </label>
          ))}
        </div>
        <div id="bao-co" role="status" className="grid gap-1 text-[.95rem] empty:hidden">
          {xet.saiCanh.map((k) => (
            <p key={k} className="text-loi">
              {t.saiSo(t.canh[k])}
            </p>
          ))}
          {xet.luuY.includes("ghep") && <p className="text-phu">{t.luuY.ghep(soThapPhan(canhDaiNhatMm / 10, nn))}</p>}
        </div>
      </fieldset>
      <NhomChon
        de={t.noiDe}
        ten="noiDe"
        ds={NOI_DE}
        nhan={t.noi}
        chon={y.noiDe}
        dat={(noiDe) => sua({ noiDe })}
        cot="grid-cols-2"
        moTa="bao-noi"
      />
      <div id="bao-noi" role="status" className="-mt-3 text-[.95rem] empty:hidden sm:col-span-2">
        {xet.tuChoi.includes("nong") && <p className="text-loi">{t.tuChoi.nong}</p>}
        {xet.luuY.includes("petg") && <p className="text-phu">{t.luuY.petg}</p>}
      </div>
      <NhomChon
        de={t.chiuLuc}
        ten="chiuLuc"
        ds={CHIU_LUC}
        nhan={t.luc}
        chon={y.chiuLuc}
        dat={(chiuLuc) => sua({ chiuLuc })}
        cot="grid-cols-3"
        moTa="bao-luc"
      />
      <div id="bao-luc" role="status" className="-mt-3 text-[.95rem] empty:hidden sm:col-span-2">
        {xet.tuChoi.includes("nang") && <p className="text-loi">{t.tuChoi.nang}</p>}
      </div>
      <label className={`${nhan} sm:col-span-2`}>
        {t.chuKhac}
        <input type="text" maxLength={120} autoComplete="off" placeholder={t.chuKhacVd} {...o("chu")} />
      </label>
      <label className={nhan}>
        {t.soLuong}
        <input type="text" inputMode="numeric" maxLength={20} autoComplete="off" placeholder="1" {...o("soLuong")} />
      </label>
      <label className={nhan}>
        {t.ngay}
        <input type="date" {...o("ngay")} />
      </label>
      <label className={`${nhan} sm:col-span-2`}>
        {t.tamGia}
        <input type="text" maxLength={60} autoComplete="off" placeholder={t.tamGiaVd} {...o("tamGia")} />
      </label>
      <NhomChon
        de={t.coSan}
        ten="coSan"
        ds={CO_SAN}
        nhan={t.coSanMuc}
        chon={y.coSan}
        dat={(coSan) => sua({ coSan })}
        cot="grid-cols-2 sm:grid-cols-4"
      />
      <div className="grid gap-3 sm:col-span-2 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-5">
        <button type="submit" className="nut nut-son">
          {t.gui}
        </button>
        <p className="text-[.95rem] text-phu">{t.guiTa}</p>
      </div>
    </form>
  );
}
