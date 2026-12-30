import { seo, Trang } from "@/app/_trang/lien-he";

export const generateMetadata = () => seo("en");

export default function Page() {
  return <Trang nn="en" />;
}
