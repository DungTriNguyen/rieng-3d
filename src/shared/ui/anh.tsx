import type { CSSProperties, ReactNode } from "react";
import type { AnhDayDu } from "@/domain/mon";

type AnhGon = Pick<AnhDayDu, "tep" | "ma" | "co">;

export function boAnh(anh: AnhGon, duoi: "avif" | "webp"): string {
  return anh.co.map((c) => `/anh/${anh.tep}.${anh.ma}-${c}.${duoi} ${c}w`).join(", ");
}

/** Một địa chỉ ảnh, lấy cỡ gần rong nhất từ dưới lên. Dùng cho src dự phòng, sitemap và dữ liệu có cấu trúc. */
export function duongDanAnh(anh: AnhGon, rong = 1200): string {
  const c = anh.co.filter((x) => x <= rong).at(-1) ?? anh.co[0]!;
  return `/anh/${anh.tep}.${anh.ma}-${c}.webp`;
}

type Props = {
  anh: AnhDayDu;
  /** Bề rộng ảnh hiện trên màn hình, để điện thoại không tải ảnh của máy tính. */
  sizes: string;
  className?: string;
  /** Ảnh lớn đầu trang: tải ngay, tải trước. Mỗi trang chỉ một ảnh. */
  uuTien?: boolean;
  /** Ảnh chỉ để trang trí, đã có chữ bên cạnh nói cùng ý. */
  trangTri?: boolean;
  /** Các thẻ source đặt trước, khi màn rộng dùng ảnh khác. */
  nguon?: ReactNode;
};

export function Anh({ anh, sizes, className, uuTien, trangTri, nguon }: Props) {
  const style: CSSProperties = { objectPosition: anh.viTri, backgroundColor: anh.nen };
  return (
    <picture className="contents">
      {nguon}
      <source type="image/avif" srcSet={boAnh(anh, "avif")} sizes={sizes} />
      <img
        src={duongDanAnh(anh, 800)}
        srcSet={boAnh(anh, "webp")}
        sizes={sizes}
        width={anh.rong}
        height={anh.cao}
        alt={trangTri ? "" : anh.ta}
        loading={uuTien ? "eager" : "lazy"}
        fetchPriority={uuTien ? "high" : undefined}
        decoding="async"
        className={className}
        style={style}
      />
    </picture>
  );
}
