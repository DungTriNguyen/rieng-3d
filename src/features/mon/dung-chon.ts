"use client";

import { useEffect, useMemo, useState } from "react";
import { DAI_TOI_DA } from "@/domain/chu-khac";
import type { LuaChon } from "@/domain/gia";
import { docThamSo } from "@/domain/lien-ket";
import { xetMau } from "@/domain/mau";
import type { MauNhua } from "@/domain/mon";
import { datTen, useTen } from "@/features/thu-chu";
import { datMau, docMau, hienMau, useMau } from "@/shared/lib/mau-khach";
import { useThamSo } from "@/shared/lib/dung-trinh-duyet";
import type { MonGon } from "./mon-gon";

/**
 * Lựa chọn của khách: lấy từ link, thiếu tên hoặc màu thì lấy thứ đã chọn ở trang khác, rồi tới những gì khách vừa sửa.
 * Hiện màu nào, và khi nào báo thieuMau, xem xetMau.
 */
export function useLuaChon(mon: MonGon, dsMau: MauNhua[]) {
  const tim = useThamSo();
  const tenDaGo = useTen();
  const tuLink = useMemo(() => docThamSo(tim, mon), [tim, mon]);
  const mauDaChon = useMau();
  const [sua, datSua] = useState<Partial<LuaChon>>({});
  const xet = xetMau(tuLink.muonMau, mauDaChon, mon, dsMau);
  const chon: LuaChon = {
    ...tuLink.chon,
    chu: tuLink.coTen ? tuLink.chon.chu : tenDaGo,
    mau: xet.mau,
    ...sua,
  };

  // Mở link có sẵn màu thì cả trang theo màu đó, rời trang thì trả về màu khách đã chọn.
  const mauLink = xet.theoLink && !sua.mau ? xet.mau : null;
  useEffect(() => {
    if (mauLink) hienMau(mauLink);
  }, [mauLink]);
  useEffect(() => () => hienMau(dsMau.some((m) => m.id === docMau()) ? docMau() : ""), [dsMau]);

  return {
    chon,
    thieuMau: sua.mau ? undefined : xet.thieu,
    dat(moi: Partial<LuaChon>) {
      if (moi.chu !== undefined) {
        moi = { ...moi, chu: moi.chu.slice(0, DAI_TOI_DA) };
        datTen(moi.chu!);
      }
      if (moi.mau) datMau(moi.mau);
      datSua((cu) => ({ ...cu, ...moi }));
    },
  };
}
