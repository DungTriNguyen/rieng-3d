"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import { dinhDangTien } from "@/domain/gia";
import { mauGanNhat } from "@/domain/mau";
import type { MauNhua, MonDayDu } from "@/domain/mon";
import { demMau, khoaTen, maNhom, soanTinNhom, tachDanhSach, tongNhom, type DonNhom } from "@/domain/nhom";
import { moNhanTin } from "@/features/nhan-tin";
import { useXetNhieu, xetTruocKhiGui } from "@/features/thu-chu";
import { datMau, useMau } from "@/shared/lib/mau-khach";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { ChonMau } from "@/shared/ui/chon-mau";
import { DongTen } from "./dong-ten";
import { suaNhom, useNhom } from "./kho";
import { OTen } from "./o-ten";

export type MonNhom = Pick<MonDayDu, "slug" | "ten" | "ma" | "gia" | "bac" | "kieu" | "mau" | "khac">;

type Props = { ds: MonNhom[]; dsMau: MauNhua[]; viDu: readonly string[] };

/** Đặt cho cả nhóm: chọn món, dán tên, chọn màu chung hoặc màu từng người, rồi ra một lời nhắn đủ từng dòng. */
export function FormNhom({ ds, dsMau, viDu }: Props) {
  const nn = useNn();
  const chu = useChu();
  const t = chu.nhom;
  const nhom = useNhom();
  const mon = ds.find((m) => m.slug === nhom.mon) ?? ds[0]!;
  const kieu = mon.kieu.find((k) => k.id === nhom.kieu)?.id ?? mon.kieu[0]!.id;
  const maMau = useMau();
  const chung = mauGanNhat(dsMau.find((m) => m.id === maMau) ?? dsMau[0]!, mon.mau);
  const o = useRef<HTMLTextAreaElement>(null);
  const [baoTrong, datBaoTrong] = useState(false);

  const { ten, du } = useMemo(() => tachDanhSach(nhom.tho), [nhom.tho]);
  const laViDu = ten.length === 0;
  const hien = laViDu ? viDu : ten;
  const kq = useXetNhieu(hien, mon.khac);
  const khoa = khoaTen(hien);
  const mauCua = (i: number): MauNhua => {
    // Ví dụ thì cho mỗi tên một màu, để thấy ngay chọn màu riêng ra sao.
    if (laViDu) return nhom.rieng ? mon.mau[i % mon.mau.length]! : chung;
    const rieng = nhom.rieng && dsMau.find((m) => m.id === nhom.mau[khoa[i]!]);
    return rieng ? mauGanNhat(rieng, mon.mau) : chung;
  };
  const don: DonNhom = { mon, kieu, nguoi: ten.map((x, i) => ({ ten: x, mau: mauCua(i).id })), ngay: nhom.ngay };

  const tong = tongNhom(don);

  const doiTen = (i: number, moi: string) => {
    // Gõ mỗi số thứ tự thì không ra tên nào, giữ tên cũ để các dòng dưới không bị dồn lên.
    const sach = tachDanhSach(moi).ten[0];
    if (!sach) return;
    const dsMoi = ten.map((x, j) => (j === i ? sach : x));
    // Đổi tên thì màu đã chọn đi theo người đó, và theo cả các bạn trùng tên bị đổi thứ tự.
    const khoaMoi = khoaTen(tachDanhSach(dsMoi.join("\n")).ten);
    const mau = Object.fromEntries(
      khoaMoi.flatMap((k, j) => {
        const cu = nhom.mau[khoa[j] ?? ""];
        return cu ? [[k, cu]] : [];
      }),
    );
    suaNhom({ tho: dsMoi.join("\n"), mau });
  };

  const gui = async (e: FormEvent) => {
    e.preventDefault();
    datBaoTrong(laViDu);
    const loi = await Promise.all(ten.map((x) => xetTruocKhiGui(x, mon.khac)));
    if (laViDu || du || loi.some(Boolean)) return o.current?.focus();
    moNhanTin(soanTinNhom(don, mon.mau, nn));
  };

  const de = "mb-2 text-[.95rem] font-semibold";
  return (
    <form onSubmit={gui} noValidate className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-[5vw]">
      <div className="grid content-start gap-7">
        <fieldset>
          <legend className={de}>{t.chonMon}</legend>
          <div className="grid gap-2">
            {ds.map((m) => (
              <label key={m.slug} className="o-chon justify-between">
                <input
                  type="radio"
                  name="mon"
                  checked={mon.slug === m.slug}
                  onChange={() => suaNhom({ mon: m.slug })}
                />
                <span className="font-semibold">{m.ten}</span>
                <span className="text-[.95rem] text-phu tabular-nums">{t.giaLe(dinhDangTien(m.gia, nn))}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {mon.kieu.length > 1 && (
          <fieldset>
            <legend className={de}>{chu.mon.kieu}</legend>
            <div className="grid grid-cols-2 gap-2">
              {mon.kieu.map((k) => (
                <label key={k.id} className="o-chon">
                  <input type="radio" name="kieu" checked={kieu === k.id} onChange={() => suaNhom({ kieu: k.id })} />
                  <span>{chu.kieuKhac[k.id].ten}</span>
                  {k.cong > 0 && <small className="text-phu tabular-nums">+{dinhDangTien(k.cong, nn)}</small>}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <OTen o={o} tho={nhom.tho} ten={ten} du={du} kq={kq} viDu={viDu} />
        <fieldset>
          <legend className={de}>{t.cachMau}</legend>
          <div className="grid grid-cols-2 gap-2">
            {[false, true].map((r) => (
              <label key={String(r)} className="o-chon">
                <input type="radio" name="cach-mau" checked={nhom.rieng === r} onChange={() => suaNhom({ rieng: r })} />
                <span>{r ? t.mauRieng : t.mauChung}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <p aria-hidden="true" className="mb-1 text-[.95rem] font-semibold">
            {nhom.rieng ? t.mauConLai : chu.mon.mau}: <span className="font-normal">{chung.ten}</span>
          </p>
          <ChonMau
            nhan={nhom.rieng ? t.mauConLai : chu.mon.mau}
            ten="mau"
            ds={mon.mau}
            chon={chung.id}
            dat={(id) => datMau(id)}
          />
          {nhom.rieng && <p className="mt-1 text-[.95rem] text-phu">{t.mauRiengTa}</p>}
        </div>
        <label className="grid gap-2 text-[.95rem] font-semibold sm:max-w-60">
          {t.ngay}
          <input type="date" className="o-nhap" value={nhom.ngay} onChange={(e) => suaNhom({ ngay: e.target.value })} />
        </label>
      </div>

      <div className="grid min-w-0 content-start gap-6">
        <figure className="min-w-0">
          <ol className="ds-ten" tabIndex={0} aria-label={t.xemLai}>
            {hien.map((x, i) => (
              <DongTen
                key={`${khoa[i]}-${i}`}
                so={i + 1}
                ten={x}
                kq={kq?.[i]}
                mau={mauCua(i)}
                dsMau={mon.mau}
                rieng={nhom.rieng}
                khongLo={mon.slug !== "moc-khoa-ten"}
                viDu={laViDu}
                doiMau={(id) => suaNhom({ mau: { ...nhom.mau, [khoa[i]!]: id } })}
                doiTen={(moi) => doiTen(i, moi)}
              />
            ))}
          </ol>
          <figcaption className="mt-3 text-[.95rem] text-phu">{laViDu ? t.hinhViDu : t.hinh}</figcaption>
        </figure>
        {!laViDu && (
          <dl className="so-lieu">
            <div>
              <dt>{chu.mon.soLuong}</dt>
              <dd>{t.dem(ten.length).replace(".", "")}</dd>
            </div>
            <div>
              <dt>{chu.mon.mau}</dt>
              <dd>
                {demMau(don, mon.mau)
                  .map((x) => `${x.mau.ten} ${x.so}`)
                  .join(", ")}
              </dd>
            </div>
            <div>
              <dt>{t.tong(tong.tu)}</dt>
              <dd className="tabular-nums">{dinhDangTien(tong.tien, nn)}</dd>
            </div>
            <div>
              <dt>{chu.mon.maDoi}</dt>
              <dd className="font-semibold tracking-wider">{maNhom(don)}</dd>
            </div>
          </dl>
        )}
        <div className="grid gap-2">
          <button type="submit" className="nut nut-son w-full sm:w-auto sm:justify-self-start">
            {t.gui}
          </button>
          <p role="status" className="min-h-[1.6em] text-[.95rem] text-phu">
            {baoTrong && laViDu ? t.trongDs : t.guiTa}
          </p>
        </div>
      </div>
    </form>
  );
}
