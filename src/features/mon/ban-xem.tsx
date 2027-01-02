"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ghiGia, tamTinh } from "@/domain/gia";
import { linkXem, thamSo } from "@/domain/lien-ket";
import { maDoiChieu } from "@/domain/ma-doi-chieu";
import type { MauNhua } from "@/domain/mon";
import { duongTheo } from "@/domain/ngon-ngu";
import { soanTinDat, soanTinHoi } from "@/domain/tin-nhan";
import { chep, moNhanTin } from "@/features/nhan-tin";
import { baoLoiChu, TenMau, useVuaMon, xetTruocKhiGui } from "@/features/thu-chu";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";
import { useLuaChon } from "./dung-chon";
import type { MonGon } from "./mon-gon";

/** Bản xem thử mở từ link: để shop đối chiếu, hoặc để khách gửi cho người khác xem. */
export function BanXem({ mon: goc, dsMau, anh }: { mon: MonGon; dsMau: MauNhua[]; anh: ReactNode }) {
  const nn = useNn();
  const loi = useChu();
  // Link có thể là của đơn đang làm, nên màu hết nhựa sau đó vẫn phải hiện đúng màu khách đã đặt.
  const mon = useMemo(() => ({ ...goc, mau: [...goc.mau, ...goc.mauHet] }), [goc]);
  const { chon } = useLuaChon(mon, dsMau);
  const hien = chon.chu.trim() || mon.khac.goiY;
  const { phong, rongEm } = useVuaMon(hien, mon.khac);
  const baoLoi = baoLoiChu(useVuaMon(chon.chu, mon.khac), loi.mon);
  const [baoTin, datBaoTin] = useState("");
  const mau = mon.mau.find((m) => m.id === chon.mau) ?? mon.mau[0]!;
  const nhan = mon.trangThai === "nhan-dat";
  const dong: [string, string][] = [
    [loi.mon.kieu, loi.kieuKhac[chon.kieu].ten],
    [loi.mon.mau, mau.ten],
    [loi.mon.soLuong, String(chon.soLuong)],
    [mon.trangThai === "sap-co" ? loi.chung.giaDuKien : loi.mon.tamTinh, ghiGia(tamTinh(mon, chon), mon.giaTu, nn)],
    [loi.mon.maDoi, maDoiChieu(mon.ma, chon)],
  ];

  // Link do người khác gửi hoặc sửa tay được, nên chữ ở đây vẫn phải xét như ở trang món.
  const gui = async () => {
    if (!nhan) return moNhanTin(soanTinHoi(mon, nn));
    if (await xetTruocKhiGui(chon.chu, mon.khac)) return;
    moNhanTin(soanTinDat(mon, mau.ten, chon, location.origin + duongTheo(nn, linkXem(mon.slug, chon)), nn));
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-16">
      <div className="grid gap-3">
        <TenMau chu={hien} mau={mau} phong={phong} rongEm={rongEm} className="tran-le aspect-[5/2]" />
        {anh}
      </div>
      <div className="grid gap-6">
        <h2 className="text-[2rem] leading-tight break-words">
          {chon.chu.trim() ? loi.xem.moDau(chon.chu.trim()) : loi.xem.chuaCoTen}
        </h2>
        <p role="status" className={baoLoi ? "" : "sr-only"}>
          {baoLoi && `${baoLoi} ${loi.xem.suaTruoc}`}
        </p>
        {mon.trangThai === "an" && <p>{loi.mon.tamNgung}</p>}
        {mon.mauHet.includes(mau) && <p>{loi.mon.dangHet(mau.ten.toLowerCase())}</p>}
        <dl className="so-lieu">
          {dong.map(([t, d]) => (
            <div key={t}>
              <dt>{t}</dt>
              <dd className="tabular-nums">{d}</dd>
            </div>
          ))}
        </dl>
        <div className="grid gap-3 sm:grid-cols-2">
          {!baoLoi && (
            <button type="button" className="nut nut-son sm:col-span-2" onClick={() => void gui()}>
              {nhan ? loi.mon.dat : loi.mon.baoKhiCo}
            </button>
          )}
          <LienKet
            className={`nut ${baoLoi ? "nut-son sm:col-span-2" : "nut-vien"}`}
            href={`/mon/${mon.slug}?${thamSo(chon)}`}
            prefetch={false}
          >
            {loi.xem.sua}
          </LienKet>
          <button
            type="button"
            className="nut nut-vien"
            onClick={async () => datBaoTin((await chep(location.href)) ? loi.xem.daChepLink : location.href)}
          >
            {loi.xem.chepLink}
          </button>
        </div>
        <p role="status" className="min-h-[1.6em] text-[.95rem] break-all">
          {baoTin}
        </p>
      </div>
    </div>
  );
}
