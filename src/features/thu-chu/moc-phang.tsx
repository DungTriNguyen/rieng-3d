import type { MauNhua, PhongKhac } from "@/domain/mon";
import { phongKhac } from "@/shared/config/brand";

type Props = {
  chu: string;
  mau: Pick<MauNhua, "hex" | "hexChu">;
  phong: PhongKhac;
  loi?: boolean;
  /** Món không phải móc khóa thì không vẽ lỗ xỏ khoen. */ khongLo?: boolean;
};

/** Móc khóa vẽ phẳng để soát tên, cùng ý với TenMau: đúng phông, đúng màu, không giả vật liệu. */
export function MocPhang({ chu, mau, phong, loi, khongLo }: Props) {
  const p = phongKhac[phong];
  return (
    <span
      className="moc-phang"
      data-loi={loi}
      data-khong-lo={khongLo}
      style={{ background: mau.hex, color: mau.hexChu }}
    >
      <span style={{ fontFamily: `var(${p.bien})`, fontStretch: p.rong, fontWeight: p.dam }}>{chu}</span>
    </span>
  );
}
