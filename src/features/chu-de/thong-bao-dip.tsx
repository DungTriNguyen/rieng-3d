"use client";

import { ngayGon, trangThaiDip, xepDip, type LichDip } from "@/domain/lich";
import { useLuc } from "@/shared/lib/dung-trinh-duyet";
import { useChu, useNn } from "@/shared/lib/ngon-ngu";
import { LienKet } from "@/shared/ui/lien-ket";

type Dip = LichDip & { slug: string; ten: string; thuTu: number };

/** Dòng dưới lời đầu trang chủ: dịp đang nhận đặt và gần ngày nhất, không có thì thôi. banMau: web còn món mẫu thì luôn nói rõ. */
export function ThongBaoDip({ ds, banMau }: { ds: Dip[]; banMau: boolean }) {
  const luc = useLuc();
  const nn = useNn();
  const t = useChu().chung;
  const d = banMau || luc === null ? undefined : xepDip(ds, luc).find((x) => trangThaiDip(x, luc) === "dang-nhan");
  if (banMau) return <p className="font-semibold">{t.thongBaoMau}</p>;
  if (!d) return null;
  return (
    <LienKet
      href={`/chu-de/${d.slug}`}
      className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
    >
      {t.thongBaoDip(d.ten, ngayGon(d.hanDat!, nn))}
    </LienKet>
  );
}
