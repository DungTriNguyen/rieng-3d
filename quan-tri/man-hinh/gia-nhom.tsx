import { dinhDangTien } from "@/domain/gia";
import type { GiaNhom } from "@/domain/gia-nhom";
import { docTien } from "@/domain/so";
import { chuGiaNhom } from "./chu";
import { PhanSua } from "./khung-sua";
import { taoMuc, type PropsThan } from "./muc";
import { ONhap } from "./o-nhap";

/** gia: mỗi món một hàng ô, đúng thứ tự các mốc. */
type Go = { moc: number[]; gia: Record<string, string[]> };

const tien = (dong: number) => dinhDangTien(dong, "vi");
/** Trong ô chỉ có số, chữ đ nằm sẵn ở cuối ô. */
const chuO = (dong: number | null) => (dong === null ? "" : tien(dong).replace("đ", ""));

/** Để chủ shop thấy ngay gõ nhầm số 0: cả đợt bao nhiêu tiền, rẻ hơn giá lẻ mấy phần. */
function tinhThu(chu: string, moc: number, le: number): string {
  const gia = docTien(chu);
  if (gia === null) return chuGiaNhom.trong;
  return typeof gia === "number"
    ? chuGiaNhom.caDot(moc, tien(gia * moc), Math.round((1 - gia / le) * 100))
    : chuGiaNhom.viDu;
}

function Than({ go, doi, loi, danhMuc: { nhom } }: PropsThan<Go>) {
  return (
    <>
      <p className="-mt-6 max-w-[40rem] text-phu">{chuGiaNhom.chu}</p>
      {Object.entries(go.gia).map(([slug, hang]) => {
        const mon = nhom.find((m) => m.slug === slug)!;
        const dat = (i: number, x: string) =>
          doi({ ...go, gia: { ...go.gia, [slug]: hang.map((cu, j) => (j === i ? x : cu)) } });
        return (
          <PhanSua key={slug} de={mon.ten} chu={chuGiaNhom.giaLe(tien(mon.gia))}>
            <div role="group" aria-label={mon.ten} className="grid grid-cols-2 gap-x-4 gap-y-6">
              {go.moc.map((moc, i) => (
                <ONhap
                  key={moc}
                  nhan={chuGiaNhom.tu(moc)}
                  goiY={tinhThu(hang[i]!, moc, mon.gia)}
                  giaTri={hang[i]!}
                  loi={loi(`gia.${slug}.${i}`)}
                  banPhim="numeric"
                  donVi="đ"
                  doi={(x) => dat(i, x)}
                  roi={() => {
                    const gia = docTien(hang[i]!);
                    if (typeof gia === "number" && chuO(gia) !== hang[i]) dat(i, chuO(gia));
                  }}
                />
              ))}
            </div>
          </PhanSua>
        );
      })}
    </>
  );
}

export const mucGiaNhom = taoMuc<GiaNhom, Go>({
  raGo: ({ moc, gia }, { nhom }) => {
    // Giữ thứ tự đang có, món mới nhận đặt nhóm thì thêm vào cuối, món thôi nhận thì bỏ.
    const slug = nhom.map((m) => m.slug);
    const xep = [...Object.keys(gia).filter((s) => slug.includes(s)), ...slug.filter((s) => !(s in gia))];
    return { moc, gia: Object.fromEntries(xep.map((s) => [s, moc.map((_, i) => chuO(gia[s]?.[i] ?? null))])) };
  },
  tuGo: ({ moc, gia }) => ({
    moc,
    gia: Object.fromEntries(Object.entries(gia).map(([s, ds]) => [s, ds.map(docTien)])),
  }),
  Than,
});
