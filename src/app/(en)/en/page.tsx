import { seo, Trang } from "@/app/_trang/trang-chu";

export const generateMetadata = () => seo("en");

export default function Page() {
  return <Trang nn="en" />;
}
