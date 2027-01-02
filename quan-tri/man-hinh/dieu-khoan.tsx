import type { DieuKhoan } from "@/domain/dieu-khoan";
import { docSoGo, soThapPhan } from "@/domain/so";
import { chuDieuKhoan } from "./chu";
import { PhanSua } from "./khung-sua";
import { taoMuc, type PropsThan } from "./muc";
import { ONhap } from "./o-nhap";

/** Tên ô trùng với đường dẫn lỗi máy chủ trả về. */
export type O =
  "datCocPhanTram" | "suaHinhLan" | "giaoHangNgay.0" | "giaoHangNgay.1" | "baoLoiNgay" | "saiSoMm" | "canhDaiNhatMm";
type Go = { chot: boolean } & Record<O, string>;

const PHAN: readonly { ten: keyof typeof chuDieuKhoan.phan; o: readonly O[] }[] = [
  { ten: "datHang", o: ["datCocPhanTram", "suaHinhLan"] },
  { ten: "giaoHang", o: ["giaoHangNgay.0", "giaoHangNgay.1"] },
  { ten: "loi", o: ["baoLoiNgay", "saiSoMm"] },
  { ten: "may", o: ["canhDaiNhatMm"] },
];

function Than({ go, doi, loi }: PropsThan<Go>) {
  return (
    <>
      <p className="-mt-6 max-w-[40rem] text-phu">{chuDieuKhoan.chu}</p>
      {PHAN.map(({ ten, o }) => (
        <PhanSua key={ten} de={chuDieuKhoan.phan[ten]}>
          {o.map((k) => (
            <ONhap
              key={k}
              {...chuDieuKhoan.o[k]}
              giaTri={go[k]}
              loi={loi(k)}
              banPhim="decimal"
              doi={(x) => doi({ ...go, [k]: x })}
            />
          ))}
        </PhanSua>
      ))}
      <PhanSua de={chuDieuKhoan.chot.de}>
        <label className="flex min-h-11 cursor-pointer items-center gap-4">
          <input
            type="checkbox"
            role="switch"
            className="gat"
            checked={go.chot}
            aria-describedby="chot-chu"
            onChange={(e) => doi({ ...go, chot: e.target.checked })}
          />
          <span className="font-semibold">{chuDieuKhoan.chot.nhan}</span>
        </label>
        <p id="chot-chu" className="-mt-3 text-phu">
          {chuDieuKhoan.chot.chu}
        </p>
      </PhanSua>
    </>
  );
}

/** Web giữ cạnh dài nhất bằng mm, chủ shop gõ bằng cm. */
const raMm = (chu: string) => {
  const cm = docSoGo(chu);
  return typeof cm === "number" ? Math.round(cm * 10) : cm;
};

export const mucDieuKhoan = taoMuc<DieuKhoan, Go>({
  raGo: (x) => {
    const so = (n: number) => soThapPhan(n, "vi");
    return {
      chot: !x.demo,
      datCocPhanTram: so(x.datCocPhanTram),
      suaHinhLan: so(x.suaHinhLan),
      "giaoHangNgay.0": so(x.giaoHangNgay[0]),
      "giaoHangNgay.1": so(x.giaoHangNgay[1]),
      baoLoiNgay: so(x.baoLoiNgay),
      saiSoMm: so(x.saiSoMm),
      canhDaiNhatMm: so(x.canhDaiNhatMm / 10),
    };
  },
  tuGo: (go) => ({
    demo: !go.chot,
    baoLoiNgay: docSoGo(go.baoLoiNgay),
    datCocPhanTram: docSoGo(go.datCocPhanTram),
    suaHinhLan: docSoGo(go.suaHinhLan),
    giaoHangNgay: [docSoGo(go["giaoHangNgay.0"]), docSoGo(go["giaoHangNgay.1"])],
    saiSoMm: docSoGo(go.saiSoMm),
    canhDaiNhatMm: raMm(go.canhDaiNhatMm),
  }),
  Than,
});
