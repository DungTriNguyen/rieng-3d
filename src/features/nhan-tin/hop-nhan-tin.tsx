"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DS_KENH, lienHe, type Kenh } from "@/shared/config/lien-he";
import { useChu } from "@/shared/lib/ngon-ngu";
import { BieuTuong } from "@/shared/ui/bieu-tuong";
import { chep } from "./chep";
import { khoNhan } from "./kho";

const COLINK = DS_KENH.some((k) => lienHe[k].link);

/** Danh sách nhóm có thể dài hàng nghìn ký tự, nhét vào link thì kênh chat từ chối. Dài quá thì chép rồi dán. */
const LINK_DAI_NHAT = 2000;
const dienSan = (k: Kenh, loi: string) => lienHe[k].nhanSan && encodeURIComponent(loi).length <= LINK_DAI_NHAT;

function linkKenh(k: Kenh, loi: string): string {
  const { link } = lienHe[k];
  if (!link) return "";
  return dienSan(k, loi) ? `${link}${link.includes("?") ? "&" : "?"}text=${encodeURIComponent(loi)}` : link;
}

/** Hộp soạn lời nhắn, đặt một lần ở khung chung của web. */
export function HopNhanTin() {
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
      {mo && <NoiDung key={mo.loi} loiDau={mo.loi} dong={() => hop.current?.close()} />}
    </dialog>
  );
}

function NoiDung({ loiDau, dong }: { loiDau: string; dong: () => void }) {
  const chu = useChu();
  const [loi, datLoi] = useState(loiDau);
  const [baoTin, datBaoTin] = useState("");
  const o = useRef<HTMLTextAreaElement>(null);

  const chepLoi = async (kenh?: Kenh) => {
    if (await chep(loi)) {
      datBaoTin(kenh && !dienSan(kenh, loi) ? chu.nhanTin.daChepDan(lienHe[kenh].ten) : chu.nhanTin.daChep);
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
      <button type="button" className={`nut ${COLINK ? "nut-vien" : "nut-son"}`} onClick={() => void chepLoi()}>
        <BieuTuong ten="copy" className="size-5" />
        {chu.nhanTin.chep}
      </button>
      {/* Biểu tượng của Zalo chính là chữ Zalo, nên kênh này chỉ ghi tên. */}
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {DS_KENH.map((k) => (
          <li key={k}>
            {lienHe[k].link ? (
              <a
                className="kenh"
                href={linkKenh(k, loi)}
                target="_blank"
                rel="noopener"
                onClick={() => void chepLoi(k)}
              >
                {k !== "zalo" && <BieuTuong ten={k} />}
                {lienHe[k].ten}
              </a>
            ) : (
              <span className="kenh text-phu">
                {k !== "zalo" && <BieuTuong ten={k} />}
                {lienHe[k].ten}
              </span>
            )}
          </li>
        ))}
      </ul>
      <p role="status" className="min-h-[1.6em] text-[.95rem]">
        {baoTin || (COLINK ? "" : chu.nhanTin.chuaCoLink)}
      </p>
    </div>
  );
}
