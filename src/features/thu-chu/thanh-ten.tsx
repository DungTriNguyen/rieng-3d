"use client";

import { DAI_TOI_DA, kyTuKhongKhacDuoc } from "@/domain/chu-khac";
import type { MauNhua } from "@/domain/mon";
import { datMau, useMau } from "@/shared/lib/mau-khach";
import { useChu } from "@/shared/lib/ngon-ngu";
import { ChonMau } from "@/shared/ui/chon-mau";
import { LienKet } from "@/shared/ui/lien-ket";
import { datTen, useTen } from "./ten";

type Props = { ds: MauNhua[]; /** Có thì hiện nút sang trang tất cả món. */ soMon?: number };

/**
 * Thanh nổi dưới màn hình: gõ tên, chọn màu, cả web đổi theo. Mỗi món rộng hẹp khác nhau
 * nên ở đây chỉ soát ký tự, tên có vừa món hay không thì trang món đo và báo.
 */
export function ThanhTen({ ds, soMon }: Props) {
  const chu = useChu();
  const t = chu.thanhTen;
  const ten = useTen();
  const mau = useMau();
  const chon = ds.find((m) => m.id === mau)?.id ?? ds[0]!.id;
  const la = kyTuKhongKhacDuoc(ten);

  return (
    <section aria-label={t.ten} className="thanh-ten">
      <label className="thanh-ten-o">
        <span className="sr-only">{t.oTen}</span>
        <input
          type="text"
          name="ten-cua-ban"
          value={ten}
          maxLength={DAI_TOI_DA}
          placeholder={t.oTen}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
          aria-invalid={la.length > 0}
          aria-describedby="ten-bao"
          onChange={(e) => datTen(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && e.currentTarget.blur()}
        />
      </label>
      <ChonMau gon nhan={t.mau} ten="mau-web" ds={ds} chon={chon} dat={datMau} />
      {chon !== ds[0]!.id && (
        <button type="button" className="thanh-ten-ve" onClick={() => datMau("")}>
          {t.veMau}
        </button>
      )}
      {soMon !== undefined && (
        <LienKet href="/mon" className="nut nut-son hidden lg:inline-flex">
          {chu.thanhTen.xemMon(soMon)}
        </LienKet>
      )}
      <p id="ten-bao" role="status" className="thanh-ten-bao">
        {la.length > 0 && chu.mon.kyTu(la.join(" "))}
      </p>
    </section>
  );
}
