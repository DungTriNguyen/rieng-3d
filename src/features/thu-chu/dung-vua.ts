"use client";

import { useEffect, useMemo, useState } from "react";
import { xetChu, type LoiChu } from "@/domain/chu-khac";
import type { PhongKhac } from "@/domain/mon";
import { doChu, doiPhong, xemVuaMon, type VungCuaMon } from "./do-chu";

/** dangDo: phông chưa tải xong nên chưa biết chữ có vừa không, đừng coi loi trống là hợp lệ. */
export type KetQuaChu = { phong: PhongKhac; loi: LoiChu; dangDo: boolean; day: number; rongEm: number };

/** Xét chữ ngay lúc khách bấm gửi. Phông chưa tải xong thì đợi rồi mới trả lời. */
export async function xetTruocKhiGui(chu: string, vung: VungCuaMon): Promise<LoiChu> {
  await doiPhong();
  return xetChu(chu, xemVuaMon(chu, vung).vua);
}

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
    if (!coPhong) return { phong: vung.phong[0]!, loi: null, dangDo: true, day: 0, rongEm: 0 };
    const { phong, vua } = xemVuaMon(chu, vung);
    return { phong, loi: xetChu(chu, vua), dangDo: false, day: vua.day, rongEm: doChu(chu, phong).rongEm };
  }, [chu, vung, coPhong]);
}
