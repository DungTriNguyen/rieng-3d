"use client";

import type { ReactNode } from "react";
import { chuVi } from "@/shared/config/chu-giao-dien";
import { NgonNguCtx } from "./ngon-ngu";

const NGUON = { nn: "vi", chu: chuVi } as const;
const NGUON_404 = { ...NGUON, khongThay: true } as const;

export function NgonNguVi({ children, khongThay }: { children: ReactNode; khongThay?: boolean }) {
  return <NgonNguCtx value={khongThay ? NGUON_404 : NGUON}>{children}</NgonNguCtx>;
}
