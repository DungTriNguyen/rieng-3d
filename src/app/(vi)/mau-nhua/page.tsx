import { seo, Trang } from "@/app/_trang/mau-nhua";

export const generateMetadata = () => seo("vi");

export default function Page() {
  return <Trang nn="vi" />;
}
