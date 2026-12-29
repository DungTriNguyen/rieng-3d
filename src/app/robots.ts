import type { MetadataRoute } from "next";
import { choLenGoogle, diaChi } from "@/shared/lib/seo";

/**
 * Không chặn trang nào ở đây, kể cả bản preview: chặn thì Google không đọc được thẻ noindex.
 * Cloudflare có thể tự chèn robots.txt khác, kiểm lại sau khi đưa lên tên miền thật.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(choLenGoogle && { sitemap: diaChi("/sitemap.xml") }),
  };
}
