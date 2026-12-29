"use client";

import { createContext, useContext } from "react";
import type { NgonNgu } from "@/domain/ngon-ngu";
import type { Chu } from "@/shared/config/chu-giao-dien";

/** khongThay: trang 404 không có bản dịch cùng địa chỉ, nút đổi ngôn ngữ đưa về trang chủ. */
export type NguonNgonNgu = { nn: NgonNgu; chu: Chu; khongThay?: boolean };

/** Mỗi khung trang đưa vào đúng một ngôn ngữ, nên trình duyệt không tải thừa chữ của ngôn ngữ kia. */
export const NgonNguCtx = createContext<NguonNgonNgu | null>(null);

function useNguon(): NguonNgonNgu {
  const nguon = useContext(NgonNguCtx);
  if (!nguon) throw new Error("Thành phần này phải nằm trong KhungWeb");
  return nguon;
}

export const useNn = (): NgonNgu => useNguon().nn;
export const useChu = (): Chu => useNguon().chu;
export const useKhongThay = (): boolean => Boolean(useNguon().khongThay);
