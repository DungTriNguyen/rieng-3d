import { seo, Trang } from "@/app/_trang/trang-chu";

export const generateMetadata = () => seo("vi");

export default function Page() {
  return <Trang nn="vi" />;
}
