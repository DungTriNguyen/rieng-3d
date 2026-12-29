import "server-only";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { chuVi, type Chu } from "./chu-giao-dien";
import { chuEn } from "./chu-giao-dien.en";
import { chuTrangVi, type ChuTrang } from "./chu-trang";
import { chuTrangEn } from "./chu-trang.en";

/** Chữ theo ngôn ngữ, chỉ dùng ở máy chủ. Trình duyệt dùng useChu() để không phải tải cả hai thứ tiếng. */
export const chuTheo = (nn: NgonNgu): Chu => (nn === "en" ? chuEn : chuVi);
export const chuTrangTheo = (nn: NgonNgu): ChuTrang => (nn === "en" ? chuTrangEn : chuTrangVi);
