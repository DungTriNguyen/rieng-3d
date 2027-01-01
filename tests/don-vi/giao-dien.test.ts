import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import brand from "../../brand/brand.json";
import mau from "@/content/mau-nhua.json";

const doc = (p: string) => readFileSync(p, "utf8");
const css = doc("src/app/globals.css");
const mauCss = doc("brand/mau.css");

/** Độ tương phản theo WCAG giữa hai mã màu #rrggbb. */
function tuongPhan(a: string, b: string): number {
  const sang = (h: string) => {
    const [r, g, x] = [1, 3, 5].map((i) => {
      const c = parseInt(h.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * x!;
  };
  const [cao, thap] = [sang(a), sang(b)].sort((x, y) => y - x);
  return (cao! + 0.05) / (thap! + 0.05);
}

describe("màu và phông", () => {
  it("biến nào dùng trong globals.css cũng có chỗ khai", () => {
    const khai = new Set([...`${css}\n${mauCss}`.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
    khai.add("--f-b"); // next/font đặt ở thẻ html
    khai.add("--f-d"); // khung-web.tsx đặt ở thẻ html, kèm phông dự phòng của tiêu đề
    khai.add("--em"); // ten-mau.tsx đặt theo từng tên
    for (const b of ["--lan-x", "--lan-y", "--lan-xa"]) khai.add(b); // lan-mau.ts đặt theo chỗ căn nhà
    const thieu = [...css.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]!).filter((b) => !khai.has(b));
    expect([...new Set(thieu)]).toEqual([]);
  });
  it("mau.css và brand.json ghi cùng một mã màu", () => {
    const [sang, toi] = mauCss.split(/:root\[data-giao-dien="toi"\]/);
    for (const [khoi, bang] of [
      [sang!, brand.themes.sang.tokens],
      [toi!, brand.themes.toi.tokens],
    ] as const)
      for (const ten of ["nen", "o", "chu", "phu", "loi", "ke-dam"] as const)
        expect(khoi, ten).toMatch(new RegExp(`--${ten}: ${bang[ten]};`, "i"));
  });
  it("chữ và viền đủ rõ ở cả hai giao diện", () => {
    for (const { tokens: t } of [brand.themes.sang, brand.themes.toi]) {
      for (const nen of [t.nen, t.o]) {
        expect(tuongPhan(t.chu, nen)).toBeGreaterThan(7);
        expect(tuongPhan(t.phu, nen)).toBeGreaterThan(4.5);
        expect(tuongPhan(t.loi, nen)).toBeGreaterThan(4.5);
        expect(tuongPhan(t["ke-dam"], nen)).toBeGreaterThan(3);
      }
    }
  });
  it("chữ trên từng màu nhựa đọc được", () => {
    for (const m of mau) expect(tuongPhan(m.hex, m.hexChu), m.ten).toBeGreaterThan(4);
  });
});
