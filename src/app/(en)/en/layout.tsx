import type { ReactNode } from "react";
import { KhungWeb, metadataChung, viewportChung } from "@/app/_khung/khung-web";
import { NgonNguEn } from "@/shared/lib/ngon-ngu-en";

export const metadata = metadataChung;
export const viewport = viewportChung;

export default function Khung({ children }: { children: ReactNode }) {
  return (
    <KhungWeb nn="en" Nguon={NgonNguEn}>
      {children}
    </KhungWeb>
  );
}
