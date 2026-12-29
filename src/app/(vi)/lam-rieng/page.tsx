import { seo, Trang } from "@/app/_trang/lam-rieng";

export const generateMetadata = () => seo("vi");

export default function Page() {
  return <Trang nn="vi" />;
}
