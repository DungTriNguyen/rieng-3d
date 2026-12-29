"use client";

import { ngayGon, trangThaiDip, xepDip, type LichDip } from "@/domain/lich";
import { useLuc } from "@/shared/lib/dung-trinh-duyet";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";

type Dip = LichDip & { slug: string; ten: string; thuTu: number };

/** Dòng trên cùng: dịp đang nhận đặt và gần ngày nhất. Không có dịp nào thì hiện câu chung. banMau: web còn món mẫu thì luôn nói rõ. */
export function ThongBaoDip({ ds, banMau }: { ds: Dip[]; banMau: boolean }) {
  const luc = useLuc();
  const nn = useNn();
  const t = useChu().chung;
  const d = banMau || luc === null ? undefined : xepDip(ds, luc).find((x) => trangThaiDip(x, luc) === "dang-nhan");
  return (
    <section aria-label={t.thongBaoTen} className="bg-mon px-3 text-center text-[.9rem] leading-6 text-chu">
      {d ? (
        <LienKet href={`/chu-de/${d.slug}`} className="inline-flex min-h-11 items-center gap-1.5 lg:min-h-10">
          {t.thongBaoDip(d.ten, ngayGon(d.hanDat!, nn))}
        </LienKet>
      ) : (
        <span className="inline-flex min-h-11 items-center lg:min-h-10">{banMau ? t.thongBaoMau : t.thongBao}</span>
      )}
    </section>
  );
}
