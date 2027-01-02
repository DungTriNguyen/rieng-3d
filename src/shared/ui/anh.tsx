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
  /** Chỉ hiện đúng một màu nhựa, không đổi theo màu khách đang chọn. */
  mau?: string;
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
  /** Như nguon, cho ảnh có nhiều màu. */
  nguonMau?: (mau: string) => ReactNode;
};

/**
 * Ảnh có nhiều màu nhựa thì đặt sẵn mọi màu trong HTML, CSS hiện đúng một ảnh theo màu khách chọn, ảnh khác không tải.
 * Các ảnh chồng lên nhau lúc đổi màu, nên className phải đặt ảnh absolute trong khung.
 */
export function Anh({ mau, ...con }: Props) {
  const { theoMau } = con.anh;
  if (!theoMau) return <MotAnh {...con} />;
  const rieng = mau && theoMau.find((a) => a.cho.includes(mau));
  if (rieng) return <MotAnh {...con} anh={rieng} />;
  return (
    <span className="anh-mau contents">
      {theoMau.map((a) => (
        <MotAnh
          key={a.mau}
          {...con}
          anh={a}
          uuTien={con.uuTien && a.tep === con.anh.tep}
          nguon={con.nguonMau ? con.nguonMau(a.mau) : con.nguon}
          cho={a.cho.join(" ")}
        />
      ))}
    </span>
  );
}

function MotAnh({ anh, sizes, className, uuTien, trangTri, nguon, cho }: Omit<Props, "mau"> & { cho?: string }) {
  // Ảnh theo màu không tô nền, để ảnh màu cũ ở dưới còn thấy trong lúc ảnh mới đang tải.
  const style: CSSProperties = { objectPosition: anh.viTri, backgroundColor: cho ? undefined : anh.nen };
  return (
    <picture className={cho ? undefined : "contents"} data-cho={cho}>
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
