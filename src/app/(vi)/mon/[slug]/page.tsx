import { seo, thamSo, Trang } from "@/app/_trang/mon";

type Props = PageProps<"/mon/[slug]">;

export const dynamicParams = false;
export const generateStaticParams = thamSo;
export const generateMetadata = async ({ params }: Props) => seo("vi", (await params).slug);

export default async function Page({ params }: Props) {
  return <Trang nn="vi" slug={(await params).slug} />;
}
