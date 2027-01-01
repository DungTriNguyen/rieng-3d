import net from "@brand/logo/duong-net.json";
import { thuongHieu } from "@/shared/config/brand";

type Props = {
  /** Bản nhỏ dùng khi logo rộng dưới 100 px, mái dày hơn cho rõ (brand/README.md). */
  ban?: "chinh" | "nho";
  className?: string;
};

/** Logo vẽ thẳng trong trang: chữ theo màu chữ của nền, mái nhà theo màu khách chọn. */
export function Logo({ ban = "nho", className = "" }: Props) {
  const { viewBox, chu, mai } = net[ban];
  const [, , rong, cao] = viewBox.split(" ");
  return (
    <svg
      viewBox={viewBox}
      width={rong}
      height={cao}
      role="img"
      aria-label={thuongHieu.ten}
      className={className}
      data-can-nha="logo"
    >
      <path d={chu} fill="currentColor" />
      <path d={mai} fill="var(--mau)" stroke="var(--vien-mau)" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
