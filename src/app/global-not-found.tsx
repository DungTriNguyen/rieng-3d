import { duongTheo, NGON_NGU } from "@/domain/ngon-ngu";
import { thuongHieu } from "@/shared/config/brand";
import { chuTheo } from "@/shared/config/chu-theo";
import { NgonNguVi } from "@/shared/lib/ngon-ngu-vi";
import { KhungWeb, metadataChung, viewportChung } from "./_khung/khung-web";

export const metadata = { ...metadataChung, title: `${chuTheo("vi").loi.khongThay} | ${thuongHieu.ten}` };
export const viewport = viewportChung;

/** Địa chỉ sai không thuộc khung ngôn ngữ nào, nên trang này viết cả hai thứ tiếng (ADR-004). */
export default function KhongThay() {
  return (
    <KhungWeb nn="vi" Nguon={NgonNguVi} khongThay>
      <div className="grid min-h-[60svh] content-center gap-14 bien py-20">
        {NGON_NGU.map((nn, i) => {
          const chu = chuTheo(nn);
          const De = i === 0 ? "h1" : "h2";
          return (
            <section key={nn} lang={nn} className="grid gap-5">
              <De>{chu.loi.khongThay}</De>
              <p className="max-w-[52ch] text-[1.1rem] text-phu">{chu.loi.khongThayTa}</p>
              <div className="flex flex-wrap gap-3">
                <a href={duongTheo(nn, "/mon")} className={`nut ${i === 0 ? "nut-son" : "nut-vien"}`}>
                  {chu.chung.tatCaMon}
                </a>
                <a href={duongTheo(nn, "/")} className="nut nut-vien">
                  {chu.chung.trangChu}
                </a>
              </div>
            </section>
          );
        })}
      </div>
    </KhungWeb>
  );
}
