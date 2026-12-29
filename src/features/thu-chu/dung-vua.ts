"use client";

import { useEffect, useMemo, useState } from "react";
import { xetChu, type LoiChu } from "@/domain/chu-khac";
import type { PhongKhac } from "@/domain/mon";
import { doChu, doiPhong, xemVuaMon, type VungCuaMon } from "./do-chu";

export type KetQuaChu = { phong: PhongKhac; loi: LoiChu; day: number; rongEm: number };

/** Chữ có vừa vùng khắc của món không, và phải dùng phông nào. Tính theo bề rộng thật của chữ. */
export function useVuaMon(chu: string, vung: VungCuaMon): KetQuaChu {
  const [coPhong, datCoPhong] = useState(false);
  useEffect(() => {
    let con = true;
    void doiPhong().then(() => con && datCoPhong(true));
    return () => {
      con = false;
    };
  }, []);
  return useMemo(() => {
    if (!coPhong) return { phong: vung.phong[0]!, loi: null, day: 0, rongEm: 0 };
    const { phong, vua } = xemVuaMon(chu, vung);
    return { phong, loi: xetChu(chu, vua), day: vua.day, rongEm: doChu(chu, phong).rongEm };
  }, [chu, vung, coPhong]);
}
