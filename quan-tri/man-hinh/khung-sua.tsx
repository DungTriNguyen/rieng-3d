import { useEffect, useRef, useState, type FormEvent } from "react";
import type { TepSua } from "@/domain/tep-sua";
import type { DanhMuc, LoiO } from "../chung/api";
import { chuChung, CHU_MUC } from "./chu";
import type { MucBatKy } from "./muc";

type Props = {
  ten: TepSua;
  con: string | undefined;
  muc: MucBatKy;
  go: unknown;
  chuaLuu: boolean;
  danhMuc: DanhMuc;
  doi: (go: unknown) => void;
  /** Trả về các lỗi, rỗng là đã lưu. */
  luu: (noiDung: unknown) => Promise<LoiO[]>;
};

/** Khung chung của mọi màn hình sửa: tiêu đề, thanh Lưu luôn nằm dưới, sai thì con trỏ nhảy tới ô sai đầu tiên. */
export function KhungSua({ ten, con: conTrenLink, muc, go, chuaLuu, danhMuc, doi, luu }: Props) {
  const [loi, datLoi] = useState<LoiO[]>([]);
  const [viec, datViec] = useState<"" | "dang-luu" | "da-luu">("");
  const khung = useRef<HTMLFormElement>(null);
  const tenCon = conTrenLink && muc.chia?.ten(go, conTrenLink);
  const con = tenCon ? conTrenLink : undefined;
  /** Ô gồm nhiều đoạn thì máy chủ báo kèm số đoạn, ví dụ "vi.moTa.1" là đoạn thứ hai của ô "vi.moTa". */
  const loiO = (o: string) => {
    const l = loi.find((x) => x.o === o || x.o.startsWith(`${o}.`));
    const doan = l && /^\.(\d+)$/.exec(l.o.slice(o.length))?.[1];
    return doan ? chuChung.doan(Number(doan) + 1, l.chu) : l?.chu;
  };

  useEffect(() => {
    if (loi.length) khung.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [loi, con]);

  const gui = async (e: FormEvent) => {
    e.preventDefault();
    datViec("dang-luu");
    const ds = await luu(muc.tuGo(go));
    datLoi(ds);
    datViec(ds.length ? "" : "da-luu");
    const o = ds[0]?.o;
    if (o && muc.chia && !ds.some((l) => muc.chia!.cuaO(l.o) === con)) location.hash = `#/${ten}/${muc.chia.cuaO(o)}`;
  };

  return (
    <form ref={khung} onSubmit={(e) => void gui(e)} noValidate className="grid gap-12 pb-36">
      <div>
        <a href={con ? `#/${ten}` : "#/"} className="inline-flex min-h-11 items-center underline underline-offset-4">
          {con ? muc.chia?.veDau : chuChung.veDau}
        </a>
        <h1 className="mt-2">{tenCon || CHU_MUC[ten].de}</h1>
      </div>

      <muc.Than
        go={go}
        danhMuc={danhMuc}
        con={con}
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

/** rong: chiếm hết bề ngang, cho phần có hai cột. */
type PropsPhan = { de: string; chu?: string; rong?: boolean; children: React.ReactNode };

/** Một phần của màn hình sửa: tiêu đề, lời dặn, rồi các ô. */
export function PhanSua({ de, chu, rong, children }: PropsPhan) {
  return (
    <section className={`grid gap-6 ${rong ? "" : "max-w-[40rem]"}`}>
      <div className="max-w-[40rem]">
        <h2>{de}</h2>
        {chu && <p className="mt-2 text-phu">{chu}</p>}
      </div>
      {children}
    </section>
  );
}
