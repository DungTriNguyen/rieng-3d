import type { CuaHang } from "@/domain/cua-hang";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { chuTheo } from "@/shared/config/chu-theo";

const DONG = ["ten", "diaChi", "maSoThue"] as const;

type Props = { nn: NgonNgu; nguoiBan: CuaHang["nguoiBan"]; className?: string };

/** Tên, địa chỉ, mã số thuế của người bán. Mục nào chưa có thì nói thẳng là đang cập nhật. */
export function NguoiBan({ nn, nguoiBan, className = "" }: Props) {
  const t = chuTheo(nn).nguoiBan;
  return (
    <dl className={`nguoi-ban ${className}`}>
      {DONG.map((k) => (
        <div key={k}>
          <dt>{t[k]}</dt>
          <dd className={nguoiBan[k] ? "break-words" : "text-phu"}>{nguoiBan[k] ?? t.trong}</dd>
        </div>
      ))}
    </dl>
  );
}
