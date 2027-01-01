import { chuanLink } from "@/domain/chuan-link";
import type { CuaHang } from "@/domain/cua-hang";
import { DS_KENH, TEN_KENH, type Kenh } from "@/domain/kenh";
import { chuChung, chuCuaHang } from "./chu";
import { PhanSua } from "./khung-sua";
import { taoMuc, type PropsThan } from "./muc";
import { ONhap } from "./o-nhap";

const DS_NGUOI_BAN = ["ten", "diaChi", "maSoThue"] as const;
type Go = { lienHe: Record<Kenh, string>; nguoiBan: Record<(typeof DS_NGUOI_BAN)[number], string> };

const voi = <K extends string, V>(ds: readonly K[], f: (k: K) => V) =>
  Object.fromEntries(ds.map((k) => [k, f(k)])) as Record<K, V>;

function Than({ go, doi, loi }: PropsThan<Go>) {
  const datKenh = (k: Kenh, chu: string) => doi({ ...go, lienHe: { ...go.lienHe, [k]: chu } });
  return (
    <>
      <PhanSua de={chuCuaHang.lienHe.de} chu={chuCuaHang.lienHe.chu}>
        {DS_KENH.map((k) => {
          const link = go.lienHe[k];
          const sai = loi(`lienHe.${k}`);
          return (
            <ONhap
              key={k}
              nhan={TEN_KENH[k]}
              goiY={chuCuaHang.goiY[k]}
              giaTri={link}
              loi={sai}
              doi={(x) => datKenh(k, x)}
              roi={() => {
                const moi = chuanLink(k, link) ?? "";
                if (moi !== link) datKenh(k, moi);
              }}
              thu={!sai && link.startsWith("https://") ? { link, chu: chuChung.moThu } : undefined}
            />
          );
        })}
      </PhanSua>
      <PhanSua de={chuCuaHang.nguoiBan.de} chu={chuCuaHang.nguoiBan.chu}>
        {DS_NGUOI_BAN.map((k) => (
          <ONhap
            key={k}
            nhan={chuCuaHang[k].nhan}
            goiY={chuCuaHang[k].goiY}
            giaTri={go.nguoiBan[k]}
            loi={loi(`nguoiBan.${k}`)}
            doi={(x) => doi({ ...go, nguoiBan: { ...go.nguoiBan, [k]: x } })}
          />
        ))}
      </PhanSua>
    </>
  );
}

export const mucCuaHang = taoMuc<CuaHang, Go>({
  raGo: (x) => ({
    lienHe: voi(DS_KENH, (k) => x.lienHe[k] ?? ""),
    nguoiBan: voi(DS_NGUOI_BAN, (k) => x.nguoiBan[k] ?? ""),
  }),
  tuGo: (go) => ({
    lienHe: voi(DS_KENH, (k) => chuanLink(k, go.lienHe[k])),
    nguoiBan: voi(DS_NGUOI_BAN, (k) => go.nguoiBan[k].trim() || null),
  }),
  Than,
});
