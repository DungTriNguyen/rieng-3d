"use client";

import { chuanHoa } from "@/domain/chu-khac";
import type { MauNhua } from "@/domain/mon";
import { useMau } from "@/shared/lib/mau-khach";
import { useChu } from "@/shared/lib/ngon-ngu";
import type { VungCuaMon } from "./do-chu";
import { phanTramThua, useVuaMon } from "./dung-vua";
import { useTen } from "./ten";
import { TenMau } from "./ten-mau";

/** Hình soát chữ ở trang chủ: tên khách, màu khách, và lời báo có vừa món này không. */
export function TenMauKhach({ khac, ds }: { khac: VungCuaMon & { goiY: string }; ds: MauNhua[] }) {
  const loi = useChu().mon;
  const mau = useMau();
  const ten = chuanHoa(useTen());
  const hien = ten || khac.goiY;
  const kq = useVuaMon(hien, khac);
  return (
    <figure>
      <TenMau chu={hien} mau={ds.find((m) => m.id === mau) ?? ds[0]!} phong={kq.phong} rongEm={kq.rongEm} />
      <figcaption className="mt-2 min-h-[3em] text-[.95rem] text-phu">
        <span role="status">
          {loi.hinhSoat}{" "}
          {kq.loi?.loai === "ky-tu"
            ? loi.kyTu(kq.loi.kyTu.join(" "))
            : kq.loi
              ? loi.quaDai(phanTramThua(kq.day))
              : ten && !kq.dangDo && loi.conCho}
        </span>
      </figcaption>
    </figure>
  );
}
