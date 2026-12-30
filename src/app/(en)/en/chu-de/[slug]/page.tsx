import { seo, thamSo, Trang } from "@/app/_trang/chu-de";

type Props = PageProps<"/en/chu-de/[slug]">;

export const dynamicParams = false;
export const generateStaticParams = thamSo;
export const generateMetadata = async ({ params }: Props) => seo("en", (await params).slug);

export default async function Page({ params }: Props) {
  return <Trang nn="en" slug={(await params).slug} />;
}
