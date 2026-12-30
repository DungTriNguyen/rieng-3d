import { seo, Trang } from "@/app/_trang/hoi-dap";

export const generateMetadata = () => seo("vi");

export default function Page() {
  return <Trang nn="vi" />;
}
