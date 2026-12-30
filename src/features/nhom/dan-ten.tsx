"use client";

import { useMemo } from "react";
import type { MauNhua } from "@/domain/mon";
import { tachDanhSach } from "@/domain/nhom";
import { MocPhang, useXetNhieu, type VungCuaMon } from "@/features/thu-chu";
import { useMau } from "@/shared/lib/mau-khach";
import { useChu } from "@/shared/lib/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";
import { useNhom } from "./kho";
import { OTen } from "./o-ten";

type Props = {
  khac: VungCuaMon;
  ds: MauNhua[];
  /** Tên đặt ra để khách thấy trước hình, chưa dán gì thì hiện. */
  viDu: readonly string[];
};

/** Phần thử ở trang chủ: dán danh sách ra một dãy móc khóa phẳng, chọn món, màu và gửi thì sang trang đặt nhóm. */
export function DanTen({ khac, ds, viDu }: Props) {
  const t = useChu().nhom;
  const maMau = useMau();
  const mau = ds.find((m) => m.id === maMau) ?? ds[0]!;
  // Chưa dán gì thì mỗi tên một màu, bắt đầu từ màu khách đang chọn, để thấy là chọn được màu từng người.
  const bat = ds.indexOf(mau);
  const { tho } = useNhom();
  const { ten, du } = useMemo(() => tachDanhSach(tho), [tho]);
  const hien = ten.length ? ten : viDu;
  const kq = useXetNhieu(hien, khac);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-[5vw]">
      <OTen tho={tho} ten={ten} du={du} kq={kq} viDu={viDu}>
        <LienKet href="/dat-nhom" className="nut nut-son w-full sm:w-auto sm:justify-self-start">
          {t.sangTrang}
        </LienKet>
      </OTen>
      <figure className="min-w-0">
        <ul
          className="moc-lon flex max-h-[26rem] flex-wrap content-start gap-2.5 overflow-y-auto lg:gap-3"
          tabIndex={0}
        >
          {hien.map((x, i) => (
            <li key={`${i}-${x}`} className="max-w-full">
              <MocPhang
                chu={x}
                mau={ten.length ? mau : ds[(bat + i) % ds.length]!}
                phong={kq?.[i]?.phong ?? "lon"}
                loi={Boolean(kq?.[i]?.loi)}
              />
            </li>
          ))}
        </ul>
        <figcaption className="mt-3 text-[.95rem] text-phu">{ten.length ? t.hinh : t.hinhViDu}</figcaption>
      </figure>
    </div>
  );
}
