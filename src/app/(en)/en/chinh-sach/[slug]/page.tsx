import { seo, thamSo, Trang } from "@/app/_trang/chinh-sach";

type Props = PageProps<"/en/chinh-sach/[slug]">;

export const dynamicParams = false;
export const generateStaticParams = thamSo;
export const generateMetadata = async ({ params }: Props) => seo("en", (await params).slug);

export default async function Page({ params }: Props) {
  return <Trang nn="en" slug={(await params).slug} />;
}
