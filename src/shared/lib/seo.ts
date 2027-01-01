import type { Metadata } from "next";
import type { LinkKenh } from "@/domain/kenh";
import type { AnhDayDu, MonDayDu } from "@/domain/mon";
import { duongTheo, MAC_DINH, NGON_NGU, type NgonNgu } from "@/domain/ngon-ngu";
import { thuongHieu } from "@/shared/config/brand";
import bieuTuong from "@brand/logo/bieu-tuong/icon-512.png";
import { duongDanAnh } from "@/shared/ui/anh";

/** SEO dùng chung cho mọi trang (ADR-002). SITE_URL và DEPLOY_ENV được ghi cứng lúc build. */
const GOC = process.env.SITE_URL ?? "http://localhost:3000";

export const choLenGoogle = process.env.DEPLOY_ENV === "production";

/** Địa chỉ đầy đủ. duong ghi theo bản tiếng Việt, có nn thì ra địa chỉ của ngôn ngữ đó. */
export function diaChi(duong: string, nn: NgonNgu = MAC_DINH): string {
  return `${GOC}${duongTheo(nn, duong)}`;
}

/** Các bản ngôn ngữ của một trang, cho thẻ hreflang và sitemap. Máy dùng ngôn ngữ khác thì mở bản tiếng Việt. */
export const cacBan = (duong: string): Record<string, string> => ({
  ...Object.fromEntries(NGON_NGU.map((nn) => [nn, diaChi(duong, nn)])),
  "x-default": diaChi(duong),
});

const MA_VUNG: Record<NgonNgu, string> = { vi: "vi-VN", en: "en" };
const OG_VUNG: Record<NgonNgu, string> = { vi: "vi_VN", en: "en_US" };

type TrangSeo = {
  nn: NgonNgu;
  /** Địa chỉ theo bản tiếng Việt. */
  duong: string;
  tieuDe: string;
  moTa: string;
  /** Tên tệp trong public/og, do scripts/anh-chia-se.ts tạo. */
  anhChiaSe: string;
  /** Trang này đủ điều kiện lên Google chưa. Bản preview thì luôn chặn. */
  lenGoogle: boolean;
  /** Trang chủ: tiêu đề đã có tên thương hiệu, không ghép thêm. */
  nguyenTieuDe?: boolean;
};

export function pageMetadata({ nn, duong, tieuDe, moTa, anhChiaSe, lenGoogle, nguyenTieuDe }: TrangSeo): Metadata {
  const url = diaChi(duong, nn);
  const day = nguyenTieuDe ? tieuDe : `${tieuDe} | ${thuongHieu.ten}`;
  const anh = diaChi(`/og/${anhChiaSe}.jpg`);
  return {
    title: { absolute: day },
    description: moTa,
    alternates: { canonical: url, languages: cacBan(duong) },
    robots: choLenGoogle && lenGoogle ? { "max-image-preview": "large" } : { index: false, follow: true },
    openGraph: {
      type: "website",
      url,
      title: day,
      description: moTa,
      siteName: thuongHieu.ten,
      locale: OG_VUNG[nn],
      alternateLocale: NGON_NGU.filter((x) => x !== nn).map((x) => OG_VUNG[x]),
      images: [{ url: anh, width: 1200, height: 630, type: "image/jpeg", alt: tieuDe }],
    },
    twitter: { card: "summary_large_image", title: day, description: moTa, images: [anh] },
  };
}

const MA_SHOP = `${GOC}/#shop`;

const tenDai = (nn: NgonNgu) => `${thuongHieu.ten}, ${thuongHieu.nganhHang[nn]}`;

export function shopLd(lienHe: LinkKenh, nn: NgonNgu) {
  const kenh = Object.values(lienHe).filter((x) => x !== null);
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    "@id": MA_SHOP,
    name: thuongHieu.ten,
    description: tenDai(nn),
    url: diaChi("/"),
    logo: `${GOC}${bieuTuong.src}`,
    image: diaChi("/og/trang-chu.jpg"),
    areaServed: { "@type": "Country", name: "Vietnam" },
    ...(kenh.length && { sameAs: kenh }),
  };
}

export function webLd(nn: NgonNgu) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${diaChi("/", nn)}#web`,
    name: thuongHieu.ten,
    alternateName: tenDai(nn),
    url: diaChi("/", nn),
    inLanguage: MA_VUNG[nn],
    publisher: { "@id": MA_SHOP },
  };
}

export function duongDanLd(buoc: { ten: string; href: string }[], nn: NgonNgu) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: buoc.map((b, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: b.ten,
      item: diaChi(b.href, nn),
    })),
  };
}

const anhLd = (ds: AnhDayDu[]) => ds.map((a) => diaChi(duongDanAnh(a, 1200)));

/** Giá và tình trạng phải đúng như đang hiện trên trang. Không có đánh giá thật thì không khai điểm sao. */
export function monLd(m: MonDayDu, nn: NgonNgu) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: m.ten,
    description: m.seo.moTa,
    sku: m.ma,
    image: anhLd(m.anh),
    brand: { "@type": "Brand", name: thuongHieu.ten },
    material: m.nhua,
    offers: {
      "@type": "Offer",
      url: diaChi(`/mon/${m.slug}`, nn),
      price: m.gia,
      priceCurrency: "VND",
      itemCondition: "https://schema.org/NewCondition",
      availability: `https://schema.org/${m.trangThai === "nhan-dat" ? "InStock" : "OutOfStock"}`,
      seller: { "@id": MA_SHOP, "@type": "Organization", name: thuongHieu.ten },
    },
  };
}

export function danhSachLd(mon: { slug: string }[], nn: NgonNgu) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: mon.map((m, i) => ({ "@type": "ListItem", position: i + 1, url: diaChi(`/mon/${m.slug}`, nn) })),
  };
}
