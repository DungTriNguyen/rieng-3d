import { useId } from "react";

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
};

export function ONhap({ nhan, goiY, giaTri, loi, doi, roi, thu }: Props) {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {nhan}
      </label>
      <input
        id={id}
        value={giaTri}
        onChange={(e) => doi(e.target.value)}
        onBlur={roi}
        autoComplete="off"
        spellCheck={false}
        aria-invalid={!!loi}
        aria-describedby={`${id}-chu`}
        className={`min-h-12 w-full border-2 bg-o px-3 text-[1.0625rem] ${loi ? "border-loi" : "border-ke-dam"}`}
      />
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
