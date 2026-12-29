"use client";

import type { ReactNode } from "react";
import { TIN_MO } from "@/domain/tin-nhan";
import { useNn } from "@/shared/lib/ngon-ngu";
import { moNhanTin } from "./kho";

export function NutNhan({ loi, className, children }: { loi?: string; className?: string; children: ReactNode }) {
  const nn = useNn();
  return (
    <button type="button" className={className} onClick={() => moNhanTin(loi ?? TIN_MO[nn].chung)}>
      {children}
    </button>
  );
}
