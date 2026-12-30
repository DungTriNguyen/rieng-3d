"use client";

import { useEffect, useMemo, useState } from "react";
import { xetChu, type LoiChu } from "@/domain/chu-khac";
import type { PhongKhac } from "@/domain/mon";
import type { Chu } from "@/shared/config/chu-giao-dien";
import { doChu, doiPhong, xemVuaMon, type VungCuaMon } from "./do-chu";

/** dangDo: phông chưa tải xong nên chưa biết chữ có vừa không, đừng coi loi trống là hợp lệ. */
export type KetQuaChu = { phong: PhongKhac; loi: LoiChu; dangDo: boolean; day: number; rongEm: number };

/** Xét chữ ngay lúc khách bấm gửi. Phông chưa tải xong thì đợi rồi mới trả lời. */
export async function xetTruocKhiGui(chu: string, vung: VungCuaMon): Promise<LoiChu> {
  await doiPhong();
  return xetChu(chu, xemVuaMon(chu, vung).vua);
}

/** Tên dài quá mức bao nhiêu phần trăm, làm tròn lên để không bao giờ báo 0%. */
export const phanTramThua = (day: number): number => Math.max(1, Math.ceil((day - 1) * 100));

/** Câu báo khi chữ chưa in được. Chuỗi rỗng là chữ ổn hoặc còn đang đo. */
export const baoLoiChu = (kq: KetQuaChu, loi: Chu["mon"]): string =>
  kq.loi?.loai === "ky-tu"
    ? loi.kyTu(kq.loi.kyTu.join(" "))
    : kq.loi?.loai === "qua-dai"
      ? loi.quaDai(phanTramThua(kq.day))
      : "";

function useCoPhong(): boolean {
  const [co, datCo] = useState(false);
  useEffect(() => {
    let con = true;
    void doiPhong().then(() => con && datCo(true));
    return () => {
      con = false;
    };
  }, []);
  return co;
}

function xetMot(chu: string, vung: VungCuaMon): KetQuaChu {
  const { phong, vua } = xemVuaMon(chu, vung);
  return { phong, loi: xetChu(chu, vua), dangDo: false, day: vua.day, rongEm: doChu(chu, phong).rongEm };
}

/** Chữ có vừa vùng khắc của món không, và phải dùng phông nào. Tính theo bề rộng thật của chữ. */
export function useVuaMon(chu: string, vung: VungCuaMon): KetQuaChu {
  const coPhong = useCoPhong();
  return useMemo(
    () => (coPhong ? xetMot(chu, vung) : { phong: vung.phong[0]!, loi: null, dangDo: true, day: 0, rongEm: 0 }),
    [chu, vung, coPhong],
  );
}

/** Như useVuaMon cho cả danh sách tên. null là phông chưa tải xong. */
export function useXetNhieu(ds: readonly string[], vung: VungCuaMon): KetQuaChu[] | null {
  const coPhong = useCoPhong();
  return useMemo(() => (coPhong ? ds.map((x) => xetMot(x, vung)) : null), [ds, vung, coPhong]);
}
