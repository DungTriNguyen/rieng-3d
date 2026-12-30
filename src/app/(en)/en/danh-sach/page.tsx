import { seo, Trang } from "@/app/_trang/danh-sach";

export const generateMetadata = () => seo("en");

export default function Page() {
  return <Trang nn="en" />;
}
