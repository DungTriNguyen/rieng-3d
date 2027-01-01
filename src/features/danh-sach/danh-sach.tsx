"use client";

import type { ReactNode } from "react";
import { chuanHoa } from "@/domain/chu-khac";
import { boMuc, ghepMon, soanTinDanhSach, themMuc, tienTungDong, tongTien } from "@/domain/danh-sach";
import { ghiGia, kepSoLuong } from "@/domain/gia";
import { thamSo } from "@/domain/lien-ket";
import { maDoiChieu } from "@/domain/ma-doi-chieu";
import type { MonDayDu } from "@/domain/mon";
import { moNhanTin } from "@/features/nhan-tin";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { ChonSo } from "@/shared/ui/chon-so";
import { LienKet } from "@/shared/ui/lien-ket";
import { suaDanhSach, useDanhSach } from "./kho";

type Mon = Pick<MonDayDu, "slug" | "ma" | "ten" | "gia" | "bac" | "giaTu" | "kieu"> & {
  /** Tính cả màu đang hết nhựa, để món khách đã lưu không tự biến mất. */
  mau: { id: string; ten: string }[];
  mauHet: string[];
  /** Ảnh nhỏ theo từng màu, máy chủ vẽ sẵn. */
  anh: Record<string, ReactNode>;
};

export function DanhSach({ mon }: { mon: Mon[] }) {
  const ds = useDanhSach();
  const nn = useNn();
  const chu = useChu();
  const t = chu.danhSach;
  if (ds === null) return <p className="mt-10 text-phu">{t.dangMo}</p>;
  const dong = ghepMon(ds, mon);
  const tien = tienTungDong(dong);
  const ngung = ds.length - dong.length;

  return (
    <div className="mt-10 max-w-[880px]">
      {ngung > 0 && (
        <p className="mb-5">
          {t.ngung(ngung)}{" "}
          <button
            type="button"
            className="min-h-11 underline underline-offset-4"
            onClick={() => suaDanhSach((cu) => ghepMon(cu, mon).map(({ slug, chon }) => ({ slug, chon })))}
          >
            {t.donNgung(ngung)}
          </button>
        </p>
      )}
      {dong.length === 0 ? (
        <div className="grid justify-items-start gap-4 border-y border-ke py-10">
          <h2 className="text-[1.5rem]">{t.trong}</h2>
          <p className="max-w-[48ch] text-phu">{t.trongTa}</p>
          <LienKet href="/mon" className="nut nut-son">
            {chu.chung.xemMon}
          </LienKet>
        </div>
      ) : (
        <>
          <ul>
            {dong.map((m, i) => {
              const { mon: x, chon } = m;
              return (
                <li
                  key={`${x.slug}?${thamSo({ ...chon, soLuong: 1 })}`}
                  className="grid grid-cols-[124px_1fr] gap-x-4 gap-y-3 border-t border-ke py-5 sm:gap-x-6"
                >
                  <LienKet href={`/mon/${x.slug}?${thamSo(chon)}`} prefetch={false} tabIndex={-1} aria-hidden="true">
                    {x.anh[chon.mau]}
                  </LienKet>
                  <div className="min-w-0">
                    <h2 className="text-[1.1rem] leading-tight">{x.ten}</h2>
                    <p className="mt-1 font-semibold break-words">{chuanHoa(chon.chu) || t.chuTrong}</p>
                    <p className="text-[.95rem] text-phu">
                      {chu.kieuKhac[chon.kieu].ten}, {m.mau.toLowerCase()}. {chu.mon.maDoi} {maDoiChieu(x.ma, chon)}
                    </p>
                    {x.mauHet.includes(chon.mau) && (
                      <p className="text-[.95rem]">{chu.mon.dangHet(m.mau.toLowerCase())}</p>
                    )}
                  </div>
                  <div className="col-span-2 flex flex-wrap items-center gap-x-5 gap-y-2 sm:col-span-1 sm:col-start-2">
                    <ChonSo
                      nhan={`${chu.mon.soLuong}, ${x.ten}`}
                      so={chon.soLuong}
                      dat={(n) =>
                        suaDanhSach((cu) => themMuc(cu, { slug: x.slug, chon: { ...chon, soLuong: kepSoLuong(n) } }))
                      }
                    />
                    <b className="font-semibold tabular-nums">{ghiGia(tien[i]!, x.giaTu, nn)}</b>
                    <span className="ml-auto flex gap-5">
                      <LienKet
                        href={`/mon/${x.slug}?${thamSo(chon)}`}
                        prefetch={false}
                        className="inline-flex min-h-11 items-center underline underline-offset-4"
                      >
                        {t.sua}
                      </LienKet>
                      <button
                        type="button"
                        className="min-h-11 underline underline-offset-4"
                        aria-label={t.boTa(x.ten)}
                        onClick={() => suaDanhSach((cu) => boMuc(cu, m))}
                      >
                        {t.bo}
                      </button>
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="sticky bottom-0 -mx-(--le) grid grid-cols-[1fr_auto] items-center gap-x-5 border-t border-ke-dam bg-nen px-(--le) pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] lg:static lg:mx-0 lg:px-0 lg:pt-6">
            <p>
              <b className="text-[1.3rem] font-semibold tabular-nums">
                {ghiGia(
                  tongTien(dong),
                  dong.some((m) => m.mon.giaTu),
                  nn,
                )}
              </b>
              <span className="block text-[.95rem] leading-snug text-phu">{t.tong}</span>
            </p>
            <button
              type="button"
              className="nut nut-son"
              onClick={() => moNhanTin(soanTinDanhSach(dong, location.origin, nn))}
            >
              {t.gui(dong.length)}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
