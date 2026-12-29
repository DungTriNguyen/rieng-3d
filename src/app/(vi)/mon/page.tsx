import { seo, Trang } from "@/app/_trang/tat-ca-mon";

export const generateMetadata = () => seo("vi");

export default function Page() {
  return <Trang nn="vi" />;
}
