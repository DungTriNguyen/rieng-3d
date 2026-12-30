"use client";

import { usePathname } from "next/navigation";
import { duongTheo, tachNgonNgu } from "@/domain/ngon-ngu";
import { useChu, useKhongThay, useNn } from "@/shared/lib/ngon-ngu";

/**
 * Mở đúng trang đang xem bằng ngôn ngữ kia. Dùng thẻ a thường vì hai ngôn ngữ có khung <html> riêng, đằng nào
 * trình duyệt cũng tải lại cả trang. Phần sau dấu ? (tên, màu đã chọn) được mang theo lúc bấm.
 */
export function NutNgonNgu({ className, gon }: { className?: string; gon?: boolean }) {
  const kia = useNn() === "en" ? "vi" : "en";
  const { doiNgonNgu: t } = useChu().chung;
  const { duong } = tachNgonNgu(usePathname());
  const href = duongTheo(kia, useKhongThay() ? "/" : duong);
  return (
    <a
      href={href}
      hrefLang={kia}
      lang={kia}
      className={className}
      title={gon ? t.ta : undefined}
      onClick={(e) => {
        e.currentTarget.search = location.search;
      }}
    >
      {gon ? (
        <>
          <span aria-hidden="true">{t.gon}</span>
          <span className="sr-only">{t.ta}</span>
        </>
      ) : (
        t.ten
      )}
    </a>
  );
}
