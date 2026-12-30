import { seo, Trang } from "@/app/_trang/mau-nhua";

export const generateMetadata = () => seo("en");

export default function Page() {
  return <Trang nn="en" />;
}
