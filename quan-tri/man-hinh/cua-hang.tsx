import { useEffect, useRef, useState, type FormEvent } from "react";
import { chuanLink } from "@/domain/chuan-link";
import type { CuaHang } from "@/domain/cua-hang";
import { DS_KENH, TEN_KENH, type Kenh } from "@/domain/kenh";
import type { LoiO } from "../chung/api";
import { chuChung, chuCuaHang, CHU_MUC } from "./chu";
import { ONhap } from "./o-nhap";

const DS_NGUOI_BAN = ["ten", "diaChi", "maSoThue"] as const;

type Props = {
  noiDung: CuaHang;
  chuaLuu: boolean;
  doi: (x: CuaHang) => void;
  /** Trả về các lỗi, rỗng là đã lưu. */
  luu: (x: CuaHang) => Promise<LoiO[]>;
};

/** Trong lúc gõ thì ô giữ nguyên chữ. Ô trống gửi đi là null. */
const gon = (x: CuaHang): CuaHang => ({
  lienHe: Object.fromEntries(DS_KENH.map((k) => [k, chuanLink(k, x.lienHe[k] ?? "")])) as CuaHang["lienHe"],
  nguoiBan: Object.fromEntries(DS_NGUOI_BAN.map((k) => [k, x.nguoiBan[k]?.trim() || null])) as CuaHang["nguoiBan"],
});

export function TrangCuaHang({ noiDung, chuaLuu, doi, luu }: Props) {
  const [loi, datLoi] = useState<LoiO[]>([]);
  const [viec, datViec] = useState<"" | "dang-luu" | "da-luu">("");
  const khung = useRef<HTMLFormElement>(null);
  const loiO = (o: string) => loi.find((l) => l.o === o)?.chu;
  const loiChung = loiO("");

  useEffect(() => {
    if (loi.length) khung.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [loi]);

  const sua = (x: CuaHang) => {
    datViec("");
    doi(x);
  };
  const datKenh = (k: Kenh, chu: string | null) => sua({ ...noiDung, lienHe: { ...noiDung.lienHe, [k]: chu } });
  const gui = async (e: FormEvent) => {
    e.preventDefault();
    const x = gon(noiDung);
    doi(x);
    datViec("dang-luu");
    const ds = await luu(x);
    datLoi(ds);
    datViec(ds.length ? "" : "da-luu");
  };

  return (
    <form ref={khung} onSubmit={(e) => void gui(e)} noValidate className="grid gap-12 pb-36">
      <div>
        <a href="#/" className="inline-flex min-h-11 items-center underline underline-offset-4">
          {chuChung.veDau}
        </a>
        <h1 className="mt-2">{CHU_MUC["cua-hang"].de}</h1>
      </div>

      <section className="grid max-w-[40rem] gap-6">
        <div>
          <h2>{chuCuaHang.lienHe.de}</h2>
          <p className="mt-2 text-phu">{chuCuaHang.lienHe.chu}</p>
        </div>
        {DS_KENH.map((k) => {
          const link = noiDung.lienHe[k];
          const sai = loiO(`lienHe.${k}`);
          return (
            <ONhap
              key={k}
              nhan={TEN_KENH[k]}
              goiY={chuCuaHang.goiY[k]}
              giaTri={link ?? ""}
              loi={sai}
              doi={(x) => datKenh(k, x)}
              roi={() => {
                const moi = chuanLink(k, link ?? "");
                if (moi !== link) datKenh(k, moi);
              }}
              thu={!sai && link?.startsWith("https://") ? { link, chu: chuChung.moThu } : undefined}
            />
          );
        })}
      </section>

      <section className="grid max-w-[40rem] gap-6">
        <div>
          <h2>{chuCuaHang.nguoiBan.de}</h2>
          <p className="mt-2 text-phu">{chuCuaHang.nguoiBan.chu}</p>
        </div>
        {DS_NGUOI_BAN.map((k) => (
          <ONhap
            key={k}
            nhan={chuCuaHang[k].nhan}
            goiY={chuCuaHang[k].goiY}
            giaTri={noiDung.nguoiBan[k] ?? ""}
            loi={loiO(`nguoiBan.${k}`)}
            doi={(x) => sua({ ...noiDung, nguoiBan: { ...noiDung.nguoiBan, [k]: x } })}
          />
        ))}
      </section>

      <div className="thanh-luu">
        <p role="status" className={loi.length ? "font-semibold text-loi" : ""}>
          {loiChung ?? (loi.length ? chuChung.coLoi : viec === "da-luu" ? chuChung.daLuu : chuaLuu && chuChung.chuaLuu)}
        </p>
        {viec === "da-luu" ? (
          <a href="#/" className="nut nut-chinh">
            {chuChung.toiDuaLen}
          </a>
        ) : (
          <button type="submit" disabled={viec === "dang-luu" || !chuaLuu} className="nut nut-chinh">
            {viec === "dang-luu" ? chuChung.dangLuu : chuChung.luu}
          </button>
        )}
      </div>
    </form>
  );
}
