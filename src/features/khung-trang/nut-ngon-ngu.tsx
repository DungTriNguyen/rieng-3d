"use client";

import { usePathname } from "next/navigation";
import { duongTheo, tachNgonNgu } from "@/domain/ngon-ngu";
import { useChu, useKhongThay, useNn } from "@/shared/lib/ngon-ngu";

/**
 * Mở đúng trang đang xem bằng ngôn ngữ kia. Dùng thẻ a thường vì hai ngôn ngữ có khung <html> riêng, đằng nào
 * trình duyệt cũng tải lại cả trang. Phần sau dấu ? (tên, màu đã chọn) được mang theo lúc bấm.
 */
export function NutNgonNgu({ className }: { className?: string }) {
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
      onClick={(e) => {
        e.currentTarget.search = location.search;
      }}
    >
      {t.ten}
    </a>
  );
}
