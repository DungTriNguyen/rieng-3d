"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { duongTheo } from "@/domain/ngon-ngu";
import { useNn } from "@/shared/lib/ngon-ngu";

/** Link trong web. href luôn ghi theo địa chỉ tiếng Việt, đang xem tiếng Anh thì tự thêm /en. */
export function LienKet({ href, ...con }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  return <Link href={duongTheo(useNn(), href)} {...con} />;
}
