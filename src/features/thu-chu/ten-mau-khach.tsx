"use client";

import { chuanHoa } from "@/domain/chu-khac";
import type { MauNhua } from "@/domain/mon";
import { useMau } from "@/shared/lib/mau-khach";
import { useChu } from "@/shared/lib/ngon-ngu";
import type { VungCuaMon } from "./do-chu";
import { baoLoiChu, useVuaMon } from "./dung-vua";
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
      <TenMau
        chu={hien}
        mau={ds.find((m) => m.id === mau) ?? ds[0]!}
        phong={kq.phong}
        rongEm={kq.rongEm}
        className="ten-mau-lon"
      />
      <figcaption className="mt-3 min-h-[3em] text-[.95rem] text-phu sm:min-h-0">
        <span role="status">
          {loi.hinhSoat} {baoLoiChu(kq, loi) || (ten && !kq.dangDo && loi.conCho)}
        </span>
      </figcaption>
    </figure>
  );
}
