/** Kho giá trị dùng chung giữa các mảnh chạy ở trình duyệt, đọc bằng useSyncExternalStore. */
export type KhoNho<T> = { doc(): T; ghi(moi: T): void; nghe(goi: () => void): () => void };

export function taoKhoNho<T>(dau: () => T, luu?: (moi: T) => void): KhoNho<T> {
  let gia: { co: true; gt: T } | { co: false } = { co: false };
  const ds = new Set<() => void>();
  return {
    doc() {
      if (!gia.co) gia = { co: true, gt: dau() };
      return gia.gt;
    },
    ghi(moi) {
      gia = { co: true, gt: moi };
      luu?.(moi);
      ds.forEach((goi) => goi());
    },
    nghe(goi) {
      ds.add(goi);
      return () => ds.delete(goi);
    },
  };
}
