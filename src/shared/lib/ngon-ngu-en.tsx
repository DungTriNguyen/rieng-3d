"use client";

import type { ReactNode } from "react";
import { chuEn } from "@/shared/config/chu-giao-dien.en";
import { NgonNguCtx } from "./ngon-ngu";

const NGUON = { nn: "en", chu: chuEn } as const;
const NGUON_404 = { ...NGUON, khongThay: true } as const;

export function NgonNguEn({ children, khongThay }: { children: ReactNode; khongThay?: boolean }) {
  return <NgonNguCtx value={khongThay ? NGUON_404 : NGUON}>{children}</NgonNguCtx>;
}
