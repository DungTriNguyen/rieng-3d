import { seo, Trang } from "@/app/_trang/dat-nhom";

export const generateMetadata = () => seo("en");

export default function Page() {
  return <Trang nn="en" />;
}
