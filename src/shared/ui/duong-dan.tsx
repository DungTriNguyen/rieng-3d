import type { NgonNgu } from "@/domain/ngon-ngu";
import { chuTheo } from "@/shared/config/chu-theo";
import { LienKet } from "./lien-ket";

export type Buoc = { ten: string; href: string };

/** Đường dẫn đầu trang. Buộc phần tử cuối là trang đang xem, không bấm được. */
export function DuongDan({ nn, buoc, className = "" }: { nn: NgonNgu; buoc: Buoc[]; className?: string }) {
  return (
    <nav aria-label={chuTheo(nn).chung.duongDan} className={`text-[.95rem] text-phu ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-2.5">
        {buoc.map((b, i) => (
          <li key={b.href} className="flex items-center gap-2.5">
            {i > 0 && <span aria-hidden="true">/</span>}
            {i < buoc.length - 1 ? (
              <LienKet href={b.href} className="inline-flex min-h-11 items-center no-underline hover:underline">
                {b.ten}
              </LienKet>
            ) : (
              <span aria-current="page">{b.ten}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
