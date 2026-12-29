import { seo, Trang } from "@/app/_trang/lam-rieng";

export const generateMetadata = () => seo("en");

export default function Page() {
  return <Trang nn="en" />;
}
