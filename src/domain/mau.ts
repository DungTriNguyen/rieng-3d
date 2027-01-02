/** Luật cho màu khách chọn: đo độ rõ, tìm màu gần nhất. Danh sách màu nằm ở content/mau-nhua.json. */

const kenh = (hex: string): [number, number, number] => {
  const doc = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return [doc(1), doc(3), doc(5)];
};

/** Độ tương phản theo WCAG giữa hai mã màu #rrggbb. */
export function tuongPhan(a: string, b: string): number {
  const sang = (h: string) => {
    const [r, g, x] = kenh(h);
    return 0.2126 * r + 0.7152 * g + 0.0722 * x;
  };
  const [x, y] = [sang(a), sang(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Dưới mức này thì nút cùng màu với nền, phải kẻ thêm viền. Trắng, vàng trên nền sáng và đen trên nền tối đều dưới. */
const CAN_VIEN = 1.6;
export const canVien = (hex: string, nen: string): boolean => tuongPhan(hex, nen) < CAN_VIEN;

/** Toạ độ OKLab: hai màu mắt thấy gần nhau thì khoảng cách nhỏ. */
function oklab(hex: string): [number, number, number] {
  const [r, g, b] = kenh(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** Màu có sẵn giống màu khách muốn nhất. Có đúng màu đó thì trả chính nó. */
export function mauGanNhat<M extends { id: string; hex: string }>(
  muon: { id: string; hex: string },
  coSan: readonly M[],
): M {
  const dung = coSan.find((m) => m.id === muon.id);
  if (dung) return dung;
  const a = oklab(muon.hex);
  const xa = (m: M) => oklab(m.hex).reduce((t, x, i) => t + (x - a[i]!) ** 2, 0);
  return [...coSan].sort((x, y) => xa(x) - xa(y))[0]!;
}

type Mau = { id: string; hex: string };

/**
 * Món hiện màu nào khi khách chưa bấm chọn. Màu ghi trên link đi trước, rồi tới màu khách đã nhớ cho cả web.
 * thieu: màu khách muốn mà món không có hoặc đang hết nhựa, khi đó lấy màu gần nhất.
 * Màu đã nhớ mà hết nhựa thì bỏ qua, vì lúc đó cả web đã về màu của shop, món cũng phải theo.
 */
export function xetMau<M extends Mau>(
  trenLink: string | null,
  daNho: string,
  mon: { mau: readonly M[]; mauHet: readonly M[] },
  dsMau: readonly M[],
): { mau: string; thieu?: M; theoLink: boolean } {
  const link = [...dsMau, ...mon.mauHet].find((m) => m.id === trenLink);
  const muon = link ?? dsMau.find((m) => m.id === daNho);
  const mau = muon ? mauGanNhat(muon, mon.mau).id : mon.mau[0]!.id;
  return { mau, thieu: muon?.id === mau ? undefined : muon, theoLink: Boolean(link) };
}
