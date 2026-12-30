"use client";

import { useEffect, useMemo, useState } from "react";
import { DAI_TOI_DA } from "@/domain/chu-khac";
import type { LuaChon } from "@/domain/gia";
import { docThamSo } from "@/domain/lien-ket";
import { mauGanNhat } from "@/domain/mau";
import type { MauNhua } from "@/domain/mon";
import { datTen, useTen } from "@/features/thu-chu";
import { datMau, docMau, hienMau, useMau } from "@/shared/lib/mau-khach";
import { useThamSo } from "@/shared/lib/dung-trinh-duyet";
import type { MonGon } from "./mon-gon";

/**
 * Lựa chọn của khách: lấy từ link, thiếu tên hoặc màu thì lấy thứ đã chọn ở trang khác, rồi tới những gì khách vừa sửa.
 * thieuMau: màu khách đang chọn cho cả web mà món này không có, khi đó chon.mau là màu gần nhất.
 */
export function useLuaChon(mon: MonGon, dsMau: MauNhua[]) {
  const tim = useThamSo();
  const tenDaGo = useTen();
  const tuLink = useMemo(() => docThamSo(tim, mon), [tim, mon]);
  const mauDaChon = useMau();
  const [sua, datSua] = useState<Partial<LuaChon>>({});
  const muon = tuLink.coMau || sua.mau ? undefined : dsMau.find((m) => m.id === mauDaChon);
  const chon: LuaChon = {
    ...tuLink.chon,
    chu: tuLink.coTen ? tuLink.chon.chu : tenDaGo,
    ...(muon && { mau: mauGanNhat(muon, mon.mau).id }),
    ...sua,
  };

  // Mở link có sẵn màu thì cả trang theo màu đó, rời trang thì trả về màu khách đã chọn.
  const mauLink = tuLink.coMau && !sua.mau ? tuLink.chon.mau : null;
  useEffect(() => {
    if (mauLink) hienMau(mauLink);
  }, [mauLink]);
  useEffect(() => () => hienMau(dsMau.some((m) => m.id === docMau()) ? docMau() : ""), [dsMau]);

  return {
    chon,
    thieuMau: muon && muon.id !== chon.mau ? muon : undefined,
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
