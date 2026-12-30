import { seo, Trang } from "@/app/_trang/nguon-mau";

export const generateMetadata = () => seo("vi");

export default function Page() {
  return <Trang nn="vi" />;
}
