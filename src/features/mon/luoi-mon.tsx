import type { MonDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { TheMon } from "./the-mon";

/** Lưới món. Món đầu được ô rộng khi số món lẻ, nên hàng cuối không bị hở. */
export function LuoiMon({ ds, nn, cap }: { ds: MonDayDu[]; nn: NgonNgu; cap?: "h2" | "h3" }) {
  const bonCot = ds.length % 4 === 0 || ds.length === 2;
  const rongDt = ds.length % 2 === 1;
  const rongMt = !bonCot && ds.length % 3 === 2;
  return (
    <ul className={`luoi-mon ${bonCot ? "lg:grid-cols-4" : ""}`}>
      {ds.map((m, i) => {
        const dt = i === 0 && rongDt;
        const mt = i === 0 && rongMt;
        return (
          <li key={m.slug} className={`grid ${dt ? "max-lg:col-span-2" : ""} ${mt ? "lg:col-span-2" : ""}`}>
            <TheMon
              mon={m}
              nn={nn}
              cap={cap}
              className={mt ? "lg:grid-rows-[1fr_auto]" : ""}
              khung={`${dt ? "aspect-[16/11]" : "aspect-square"} ${mt ? "lg:aspect-auto lg:min-h-full" : "lg:aspect-square"}`}
              sizes={`${mt ? "(min-width: 1024px) 62vw" : bonCot ? "(min-width: 1024px) 23vw" : "(min-width: 1024px) 30vw"}, ${dt ? "100vw" : "50vw"}`}
            />
          </li>
        );
      })}
    </ul>
  );
}
