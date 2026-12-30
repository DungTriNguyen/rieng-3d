import { seo, Trang } from "@/app/_trang/cach-dat";

export const generateMetadata = () => seo("en");

export default function Page() {
  return <Trang nn="en" />;
}
