import { useEffect, useRef, useState, type FormEvent } from "react";
import type { TepSua } from "@/domain/tep-sua";
import type { DanhMuc, LoiO } from "../chung/api";
import { chuChung, CHU_MUC } from "./chu";
import type { MucBatKy } from "./muc";

type Props = {
  ten: TepSua;
  muc: MucBatKy;
  go: unknown;
  chuaLuu: boolean;
  danhMuc: DanhMuc;
  doi: (go: unknown) => void;
  /** Trả về các lỗi, rỗng là đã lưu. */
  luu: (noiDung: unknown) => Promise<LoiO[]>;
};

/** Khung chung của mọi màn hình sửa: tiêu đề, thanh Lưu luôn nằm dưới, sai thì con trỏ nhảy tới ô sai đầu tiên. */
export function KhungSua({ ten, muc, go, chuaLuu, danhMuc, doi, luu }: Props) {
  const [loi, datLoi] = useState<LoiO[]>([]);
  const [viec, datViec] = useState<"" | "dang-luu" | "da-luu">("");
  const khung = useRef<HTMLFormElement>(null);
  const loiO = (o: string) => loi.find((l) => l.o === o)?.chu;

  useEffect(() => {
    if (loi.length) khung.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [loi]);

  const gui = async (e: FormEvent) => {
    e.preventDefault();
    datViec("dang-luu");
    const ds = await luu(muc.tuGo(go));
    datLoi(ds);
    datViec(ds.length ? "" : "da-luu");
  };

  return (
    <form ref={khung} onSubmit={(e) => void gui(e)} noValidate className="grid gap-12 pb-36">
      <div>
        <a href="#/" className="inline-flex min-h-11 items-center underline underline-offset-4">
          {chuChung.veDau}
        </a>
        <h1 className="mt-2">{CHU_MUC[ten].de}</h1>
      </div>

      <muc.Than
        go={go}
        danhMuc={danhMuc}
        loi={loiO}
        doi={(x) => {
          datViec("");
          doi(x);
        }}
      />

      <div className="thanh-luu">
        <p role="status" className={loi.length ? "font-semibold text-loi" : ""}>
          {loiO("") ?? (loi.length ? chuChung.coLoi : viec === "da-luu" ? chuChung.daLuu : chuaLuu && chuChung.chuaLuu)}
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

/** Một phần của màn hình sửa: tiêu đề, lời dặn, rồi các ô. */
export function PhanSua({ de, chu, children }: { de: string; chu?: string; children: React.ReactNode }) {
  return (
    <section className="grid max-w-[40rem] gap-6">
      <div>
        <h2>{de}</h2>
        {chu && <p className="mt-2 text-phu">{chu}</p>}
      </div>
      {children}
    </section>
  );
}
