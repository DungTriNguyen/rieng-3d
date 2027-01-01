"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { dienSan, kenhHien, linkNhan, TEN_KENH, type Kenh, type LinkKenh } from "@/domain/kenh";
import { useChu } from "@/shared/lib/ngon-ngu";
import { BieuTuong } from "@/shared/ui/bieu-tuong";
import { chep } from "./chep";
import { khoNhan } from "./kho";

/** Hộp soạn lời nhắn, đặt một lần ở khung chung của web. */
export function HopNhanTin({ lienHe }: { lienHe: LinkKenh }) {
  const mo = useSyncExternalStore(khoNhan.nghe, khoNhan.doc, () => null);
  const hop = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (mo && !hop.current?.open) hop.current?.showModal();
  }, [mo]);

  return (
    <dialog
      ref={hop}
      className="hop"
      aria-labelledby="nhan-tin-de"
      onClose={() => khoNhan.ghi(null)}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      {mo && <NoiDung key={mo.loi} lienHe={lienHe} loiDau={mo.loi} dong={() => hop.current?.close()} />}
    </dialog>
  );
}

function NoiDung({ lienHe, loiDau, dong }: { lienHe: LinkKenh; loiDau: string; dong: () => void }) {
  const chu = useChu();
  const coLink = Object.values(lienHe).some(Boolean);
  const [loi, datLoi] = useState(loiDau);
  const [baoTin, datBaoTin] = useState("");
  const o = useRef<HTMLTextAreaElement>(null);

  const chepLoi = async (kenh?: Kenh) => {
    if (await chep(loi)) {
      datBaoTin(kenh && !dienSan(kenh, loi) ? chu.nhanTin.daChepDan(TEN_KENH[kenh]) : chu.nhanTin.daChep);
    } else {
      o.current?.focus();
      o.current?.select();
      datBaoTin(chu.nhanTin.khongChep);
    }
  };

  return (
    <div className="grid gap-4 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="nhan-tin-de" className="text-[1.35rem]">
          {chu.nhanTin.tieuDe}
        </h2>
        <button type="button" className="nut-tron -mr-2" aria-label={chu.chung.dong} onClick={dong}>
          <BieuTuong ten="x" />
        </button>
      </div>
      <p className="text-phu">{chu.nhanTin.ta}</p>
      <label className="grid gap-2 text-[.95rem] font-semibold">
        {chu.nhanTin.noiDung}
        <textarea
          ref={o}
          rows={9}
          className="o-nhap resize-y leading-normal"
          value={loi}
          onChange={(e) => datLoi(e.target.value)}
        />
      </label>
      <button type="button" className={`nut ${coLink ? "nut-vien" : "nut-son"}`} onClick={() => void chepLoi()}>
        <BieuTuong ten="copy" className="size-5" />
        {chu.nhanTin.chep}
      </button>
      {/* Biểu tượng của Zalo chính là chữ Zalo, nên kênh này chỉ ghi tên. */}
      <ul className="flex flex-wrap gap-2">
        {kenhHien(lienHe).map((k) => (
          <li key={k} className="flex-1 basis-[40%] sm:basis-0">
            {lienHe[k] ? (
              <a
                className="kenh"
                href={linkNhan(k, lienHe[k], loi)}
                target="_blank"
                rel="noopener"
                onClick={() => void chepLoi(k)}
              >
                {k !== "zalo" && <BieuTuong ten={k} />}
                {TEN_KENH[k]}
              </a>
            ) : (
              <span className="kenh text-phu">
                {k !== "zalo" && <BieuTuong ten={k} />}
                {TEN_KENH[k]}
              </span>
            )}
          </li>
        ))}
      </ul>
      <p role="status" className="min-h-[1.6em] text-[.95rem]">
        {baoTin || (coLink ? "" : chu.nhanTin.chuaCoLink)}
      </p>
    </div>
  );
}
