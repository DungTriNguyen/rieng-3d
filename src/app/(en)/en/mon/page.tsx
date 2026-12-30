import { seo, Trang } from "@/app/_trang/tat-ca-mon";

export const generateMetadata = () => seo("en");

export default function Page() {
  return <Trang nn="en" />;
}
