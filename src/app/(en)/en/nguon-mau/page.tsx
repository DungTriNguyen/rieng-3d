import { seo, Trang } from "@/app/_trang/nguon-mau";

export const generateMetadata = () => seo("en");

export default function Page() {
  return <Trang nn="en" />;
}
