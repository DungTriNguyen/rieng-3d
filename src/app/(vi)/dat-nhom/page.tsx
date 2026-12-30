import { seo, Trang } from "@/app/_trang/dat-nhom";

export const generateMetadata = () => seo("vi");

export default function Page() {
  return <Trang nn="vi" />;
}
