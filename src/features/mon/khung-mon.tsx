"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { DAI_TOI_DA } from "@/domain/chu-khac";
import { dinhDangTien, ghiGia, kepSoLuong, tamTinh } from "@/domain/gia";
import { linkXem } from "@/domain/lien-ket";
import { maDoiChieu } from "@/domain/ma-doi-chieu";
import type { MauNhua } from "@/domain/mon";
import { duongTheo } from "@/domain/ngon-ngu";
import { soanTinDat, soanTinHoi } from "@/domain/tin-nhan";
import { NutLuu } from "@/features/danh-sach";
import { moNhanTin } from "@/features/nhan-tin";
import { suaNhom } from "@/features/nhom";
import { baoLoiChu, TenMau, useVuaMon, xetTruocKhiGui } from "@/features/thu-chu";
import { canhKhiGo } from "@/shared/lib/canh-khi-go";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { ChonMau } from "@/shared/ui/chon-mau";
import { ChonSo } from "@/shared/ui/chon-so";
import { LienKet } from "@/shared/ui/lien-ket";
import { useLuaChon } from "./dung-chon";
import type { MonGon } from "./mon-gon";

type Props = {
  mon: MonGon;
  /** Mọi màu nhựa của shop, để biết màu khách chọn ở trang khác là màu gì. */
  dsMau: MauNhua[];
  /** Các phần máy chủ vẽ sẵn, đặt vào đúng chỗ trong khung. */
  dau: ReactNode;
  anh: ReactNode;
  than: ReactNode;
};

/**
 * Khung chính của trang món. Mẫu chữ nằm ngay trên ô gõ tên
 * nên lúc bàn phím mở vẫn thấy chữ đổi theo. Màn rộng thì chia hai cột.
 */
export function KhungMon({ mon, dsMau, dau, anh, than }: Props) {
  const nn = useNn();
  const loi = useChu();
  const { chon, dat, thieuMau } = useLuaChon(mon, dsMau);
  const kq = useVuaMon(chon.chu, mon.khac);
  const hien = chon.chu.trim() || mon.khac.goiY;
  const mauHien = useVuaMon(hien, mon.khac);
  const o = useRef<HTMLInputElement>(null);
  const hinh = useRef<HTMLDivElement>(null);
  const nutDat = useRef<HTMLDivElement>(null);
  const [nutKhuat, datNutKhuat] = useState(false);
  const nhan = mon.trangThai === "nhan-dat";
  const mau = mon.mau.find((m) => m.id === chon.mau) ?? mon.mau[0]!;
  const tong = ghiGia(tamTinh(mon, chon), mon.giaTu, nn);

  useEffect(() => {
    if (!nutDat.current) return;
    const io = new IntersectionObserver(([e]) => datNutKhuat(!e?.isIntersecting));
    io.observe(nutDat.current);
    return () => io.disconnect();
  }, []);

  const gui = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!nhan) return moNhanTin(soanTinHoi(mon, nn));
    if (await xetTruocKhiGui(chon.chu, mon.khac)) return o.current?.focus();
    moNhanTin(soanTinDat(mon, mau.ten, chon, location.origin + duongTheo(nn, linkXem(mon.slug, chon)), nn));
  };

  const baoLoi = baoLoiChu(kq, loi.mon);
  const ghiChu =
    kq.phong !== mon.khac.phong[0] ? loi.mon.phongNho : chon.chu.trim() ? loi.mon.conCho : loi.mon.chuTrong;

  return (
    <div className="khung-mon">
      <div className="khung-mon-hinh">
        <div className="khung-mon-anh">{anh}</div>
      </div>
      <div className="khung-mon-tin">
        <div className="khung-mon-dau">{dau}</div>
        <form className="khung-mon-chon" onSubmit={gui} noValidate>
          <div ref={hinh}>
            <TenMau chu={hien} mau={mau} phong={mauHien.phong} rongEm={mauHien.rongEm} />
          </div>
          <label className="grid gap-2 text-[.95rem] font-semibold">
            {mon.khac.nhan}
            <input
              ref={o}
              type="text"
              name="ten"
              className="o-nhap min-h-[3.6rem] chu-de-muc text-[1.35rem]"
              value={chon.chu}
              maxLength={DAI_TOI_DA}
              placeholder={mon.khac.goiY}
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="done"
              aria-invalid={Boolean(kq.loi)}
              aria-describedby="chu-bao"
              onFocus={(e) => canhKhiGo(e.currentTarget, hinh.current)}
              onChange={(e) => dat({ chu: e.target.value })}
            />
            <span id="chu-bao" role="status" className={`min-h-[3em] font-normal ${kq.loi ? "text-chu" : "text-phu"}`}>
              {baoLoi || ghiChu}
            </span>
          </label>

          {mon.kieu.length > 1 && (
            <fieldset>
              <legend className="mb-2 text-[.95rem] font-semibold">{loi.mon.kieu}</legend>
              <div className="grid grid-cols-2 gap-2">
                {mon.kieu.map((k) => (
                  <label key={k.id} className="o-chon">
                    <input type="radio" name="kieu" checked={chon.kieu === k.id} onChange={() => dat({ kieu: k.id })} />
                    <span>{loi.kieuKhac[k.id].ten}</span>
                    {k.cong > 0 && <small className="text-phu tabular-nums">+{dinhDangTien(k.cong, nn)}</small>}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div>
            {mon.mau.length > 1 ? (
              <>
                <p aria-hidden="true" className="mb-1 text-[.95rem] font-semibold">
                  {loi.mon.mau}: <span className="font-normal">{mau.ten}</span>
                </p>
                <ChonMau nhan={loi.mon.mau} ten="mau" ds={mon.mau} chon={mau.id} dat={(id) => dat({ mau: id })} />
              </>
            ) : (
              <p className="flex items-center gap-3 text-[.95rem]">
                <i className="hat-mau" style={{ background: mau.hex }} aria-hidden="true" />
                {loi.mon.mau}: {mau.ten.toLowerCase()}
              </p>
            )}
            {thieuMau && (
              <p className="mt-1 text-[.95rem] text-phu">
                {loi.mon[mon.mauHet.includes(thieuMau) ? "hetMau" : "thieuMau"](
                  thieuMau.ten.toLowerCase(),
                  mau.ten.toLowerCase(),
                )}
              </p>
            )}
          </div>
          <LienKet
            href="/mau-nhua"
            className="-mt-3 inline-flex min-h-11 items-center justify-self-start text-[.95rem] underline underline-offset-4"
          >
            {loi.mon.xemNhua}
          </LienKet>

          {nhan && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <span aria-hidden="true" className="text-[.95rem] font-semibold">
                {loi.mon.soLuong}
              </span>
              <ChonSo nhan={loi.mon.soLuong} so={chon.soLuong} dat={(n) => dat({ soLuong: kepSoLuong(n) })} />
              <p className="sm:ml-auto">
                {loi.mon.tamTinh} <b className="font-semibold tabular-nums">{tong}</b>
              </p>
              {mon.giaTu && <p className="w-full text-[.95rem] text-phu">{loi.mon.giaTuTa}</p>}
            </div>
          )}

          <div ref={nutDat}>
            <button type="submit" className="nut nut-son w-full">
              {nhan ? loi.mon.dat : loi.mon.baoKhiCo}
            </button>
          </div>
          {nhan && (
            <p className="text-[.95rem] text-phu">
              {loi.mon.maDoi} <b className="font-semibold tracking-wider text-chu">{maDoiChieu(mon.ma, chon)}</b>.{" "}
              {loi.mon.maDoiTa}
            </p>
          )}
          {nhan && mon.datNhom && (
            <LienKet
              href="/dat-nhom"
              onClick={() => suaNhom({ mon: mon.slug, kieu: chon.kieu })}
              className="inline-flex min-h-11 items-center justify-self-start text-[.95rem] underline underline-offset-4"
            >
              {loi.mon.datNhom}
            </LienKet>
          )}
          {nhan && <NutLuu muc={{ slug: mon.slug, chon }} khoa={kq.dangDo || Boolean(kq.loi)} />}
        </form>
        <div className="khung-mon-than">{than}</div>
      </div>

      <div className="thanh-day" data-hien={nutKhuat} inert={!nutKhuat}>
        <p className="grid min-w-0 flex-1 leading-snug">
          <b className="truncate font-semibold">{mon.ten}</b>
          <span className="text-[.95rem] text-phu tabular-nums">
            {nhan ? tong : mon.trangThai === "an" ? loi.mon.tamNgungGon : loi.chung.sapCo}
          </span>
        </p>
        <button type="button" className="nut nut-son" onClick={() => gui()}>
          {loi.chung.nhanShop}
        </button>
      </div>
    </div>
  );
}
