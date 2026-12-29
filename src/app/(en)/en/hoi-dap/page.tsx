import { seo, Trang } from "@/app/_trang/hoi-dap";

export const generateMetadata = () => seo("en");

export default function Page() {
  return <Trang nn="en" />;
}
