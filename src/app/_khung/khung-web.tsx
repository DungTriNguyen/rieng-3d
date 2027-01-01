import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ComponentType, CSSProperties, ReactNode } from "react";
import icon192 from "@brand/logo/bieu-tuong/icon-192.png";
import tao180 from "@brand/logo/bieu-tuong/apple-touch-icon-180.png";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { ChanTrang, DauTrang } from "@/features/khung-trang";
import { HopNhanTin, ThanhDay } from "@/features/nhan-tin";
import { mauTrinhDuyet, thuongHieu } from "@/shared/config/brand";
import { chuTheo } from "@/shared/config/chu-theo";
import { cssMau, maDatMau } from "@/shared/lib/css-mau";
import { MA_DAT_GIAO_DIEN } from "@/shared/lib/giao-dien";
import { diaChi } from "@/shared/lib/seo";
import "../globals.css";

/** Một tệp phông có hai trục, độ dày và độ rộng. Thiếu dòng font-stretch thì tiêu đề không ra bản rộng, không báo lỗi. */
const phong = localFont({
  src: "../../../brand/chu/web/archivo.woff2",
  variable: "--f-b",
  display: "swap",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  fallback: ["Segoe UI", "sans-serif"],
});

/**
 * Tiêu đề dùng bản rộng, dài hơn Arial gần 30%. Trong lúc chờ phông thì dùng Arial kéo rộng (khai ở globals.css),
 * không thì phông tới là tiêu đề xuống thêm dòng và đẩy cả trang.
 */
const phongDeMuc = { "--f-d": `${phong.style.fontFamily.split(",")[0]}, "tieu-de-tam", sans-serif` } as CSSProperties;

/** Từng trang tự khai tiêu đề và luật lên Google qua pageMetadata, ở đây chỉ có phần dùng chung. */
export const metadataChung: Metadata = {
  metadataBase: new URL(diaChi("/")),
  title: thuongHieu.ten,
  applicationName: thuongHieu.ten,
  icons: { icon: { url: icon192.src, sizes: "192x192", type: "image/png" }, apple: tao180.src },
  formatDetection: { telephone: false },
};

export const viewportChung: Viewport = {
  themeColor: mauTrinhDuyet.sang,
  colorScheme: "dark light",
  viewportFit: "cover",
};

type Props = {
  nn: NgonNgu;
  /** Nơi đưa chữ của ngôn ngữ này cho phần chạy ở trình duyệt. */
  Nguon: ComponentType<{ children: ReactNode; khongThay?: boolean }>;
  khongThay?: boolean;
  children: ReactNode;
};

/** Khung html chung cho cả hai ngôn ngữ và trang 404. */
export async function KhungWeb({ nn, Nguon, khongThay, children }: Props) {
  const kho = getKho(nn);
  const [mau, mauHet] = [kho.dsMau(), kho.dsMauHet()];
  const ma = (ds: typeof mau) => ds.map((m) => m.id);
  const [mon, dip, chinhSach, cuaHang] = await Promise.all([
    kho.dsMon(),
    kho.dsDip(),
    kho.dsChinhSach(),
    kho.cuaHang(),
  ]);
  return (
    <html lang={nn} className={phong.variable} style={phongDeMuc} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MA_DAT_GIAO_DIEN + ";" + maDatMau(ma(mau), ma(mauHet)) }} />
        <style dangerouslySetInnerHTML={{ __html: cssMau(mau, mauHet) }} />
      </head>
      <body>
        <Nguon khongThay={khongThay}>
          <a href="#noi-dung" className="nut nut-son absolute top-3 left-3 z-50 -translate-y-24 focus:translate-y-0">
            {chuTheo(nn).chung.boQua}
          </a>
          <DauTrang nn={nn} dip={dip} />
          <main id="noi-dung" tabIndex={-1}>
            {children}
          </main>
          <ChanTrang nn={nn} mon={mon} dip={dip} chinhSach={chinhSach} cuaHang={cuaHang} />
          <ThanhDay />
          <HopNhanTin lienHe={cuaHang.lienHe} />
        </Nguon>
      </body>
    </html>
  );
}
