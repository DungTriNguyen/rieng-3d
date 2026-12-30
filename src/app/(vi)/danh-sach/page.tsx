import { seo, Trang } from "@/app/_trang/danh-sach";

export const generateMetadata = () => seo("vi");

export default function Page() {
  return <Trang nn="vi" />;
}
