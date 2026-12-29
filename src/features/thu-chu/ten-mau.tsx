import type { CSSProperties } from "react";
import type { MauNhua, PhongKhac } from "@/domain/mon";
import { phongKhac } from "@/shared/config/brand";

type Props = {
  chu: string;
  mau: Pick<MauNhua, "hex" | "hexChu">;
  phong: PhongKhac;
  /** Bề rộng chữ tính bằng em, đo ở useVuaMon. 0 là chưa đo được thì ước theo số chữ cái. */
  rongEm: number;
  className?: string;
};

/**
 * Mẫu chữ phẳng: đúng phông và đúng màu nhựa, để soát chính tả và dấu.
 * Cố ý không giả vật liệu, bóng đổ hay nét lõm. Món trông ra sao thì xem ảnh chụp.
 */
export function TenMau({ chu, mau, phong, rongEm, className = "" }: Props) {
  const p = phongKhac[phong];
  const bien = {
    "--em": rongEm || Math.max(chu.length * 0.52, 1),
    background: mau.hex,
    color: mau.hexChu,
  } as CSSProperties;
  return (
    <div className={`ten-mau ${className}`} style={bien}>
      <span
        style={{
          fontFamily: `var(${p.bien})`,
          fontStretch: p.rong,
          fontWeight: p.dam,
          WebkitTextStrokeWidth: `${p.themNet}em`,
        }}
      >
        {chu}
      </span>
    </div>
  );
}
