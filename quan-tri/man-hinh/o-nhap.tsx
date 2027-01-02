import { useId } from "react";
import type { NgonNgu } from "@/domain/ngon-ngu";

type Props = {
  nhan: string;
  goiY: string;
  giaTri: string;
  loi?: string | undefined;
  doi: (x: string) => void;
  /** Rời ô thì sửa lại cho gọn, ví dụ số điện thoại thành link. */
  roi?: () => void;
  /** Link để bấm thử. */
  thu?: { link: string; chu: string } | undefined;
  /** Chữ cố định ở cuối ô, ví dụ "ngày". */
  donVi?: string;
  banPhim?: "numeric" | "decimal";
  /** Ô cho đoạn dài, cao dần theo chữ. */
  dai?: boolean;
  ngonNgu?: NgonNgu;
  kieu?: "text" | "date";
};

export function ONhap({ nhan, goiY, giaTri, loi, doi, roi, thu, donVi, banPhim, dai, ngonNgu, kieu = "text" }: Props) {
  const id = useId();
  const chung = {
    id,
    value: giaTri,
    onBlur: roi,
    lang: ngonNgu,
    autoComplete: "off",
    spellCheck: false,
    "aria-invalid": !!loi,
    "aria-describedby": `${donVi ? `${id}-don-vi ` : ""}${id}-chu`,
  };
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {nhan}
      </label>
      <div className={`o-nhap ${loi ? "border-loi" : "border-ke-dam"}`}>
        {dai ? (
          <textarea {...chung} rows={3} onChange={(e) => doi(e.target.value)} />
        ) : (
          <input {...chung} type={kieu} inputMode={banPhim} onChange={(e) => doi(e.target.value)} />
        )}
        {donVi && (
          <span id={`${id}-don-vi`} className="pr-3 text-phu">
            {donVi}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <p id={`${id}-chu`} className={`text-[.95rem] ${loi ? "font-semibold text-loi" : "text-phu"}`}>
          {loi ?? goiY}
        </p>
        {thu && (
          <a
            href={thu.link}
            target="_blank"
            rel="noreferrer"
            aria-label={`${thu.chu} ${nhan}`}
            className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
          >
            {thu.chu}
          </a>
        )}
      </div>
    </div>
  );
}
