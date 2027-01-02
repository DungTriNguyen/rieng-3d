import type { AnhDayDu, MonDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { TheMon } from "./the-mon";

/**
 * Kệ món trang chủ, các ô ghép sát nhau: món đầu một ô lớn, món cuối nằm ngang khi cần lấp cho kín hàng.
 * anhLon: ảnh riêng cho ô lớn, không có thì dùng ảnh đầu của món.
 * Điện thoại hai cột, máy tính bốn cột.
 */
export function KeMon({ ds, nn, anhLon }: { ds: MonDayDu[]; nn: NgonNgu; anhLon?: AnhDayDu }) {
  const cuoi = ds.length - 1;
  const ngangMt = cuoi % 4 === 3;
  const ngangDt = cuoi % 2 === 1;
  return (
    <ul className="luoi-mon ke-mon">
      {ds.map((m, i) => {
        if (i === 0)
          return (
            <li key={m.slug} className="ke-lon">
              <TheMon
                mon={m}
                nn={nn}
                anh={anhLon}
                khung="max-lg:aspect-[1/1.04] lg:h-full"
                sizes="(min-width: 1024px) 48vw, 100vw"
              />
            </li>
          );
        const dt = i === cuoi && ngangDt;
        const mt = i === cuoi && ngangMt;
        return (
          <li key={m.slug} className={`grid ${dt ? "max-lg:col-span-2" : ""} ${mt ? "lg:col-span-2" : ""}`}>
            <TheMon
              mon={m}
              nn={nn}
              khung={`${dt ? "aspect-[16/10]" : "aspect-square"} ${mt ? "lg:aspect-[2/1]" : "lg:aspect-square"}`}
              sizes={`(min-width: 1024px) ${mt ? 48 : 24}vw, ${dt ? 100 : 50}vw`}
            />
          </li>
        );
      })}
    </ul>
  );
}
