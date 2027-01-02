import { useId, useState } from "react";
import type { DanhMuc } from "../chung/api";
import { chuMonSua } from "./chu";
import { taiAnh } from "./tai-anh";

type Props = {
  mau: DanhMuc["mau"][number];
  /** Mã các ảnh, ảnh đầu là ảnh chính. */
  ds: string[];
  loi: string | undefined;
  doi: (sua: (cu: string[]) => string[]) => void;
};

/** Ảnh chụp của một màu nhựa. Ảnh gửi lên kho ngay khi chọn, nhưng khách chỉ thấy sau khi lưu và đưa lên web. */
export function AnhMau({ mau, ds, loi, doi }: Props) {
  const id = useId();
  const [dangTai, datDangTai] = useState(0);
  const [hong, datHong] = useState<string[]>([]);
  const chu = chuMonSua.anh;
  const ten = mau.ten.toLowerCase();

  const them = async (tep: File[]) => {
    datHong([]);
    datDangTai((n) => n + tep.length);
    // Lần lượt từng ảnh, để điện thoại yếu không phải mở nhiều ảnh lớn cùng lúc và thứ tự giữ đúng như đã chọn.
    for (const t of tep) {
      const kq = await taiAnh(t);
      if ("ma" in kq) doi((cu) => (cu.includes(kq.ma) ? cu : [...cu, kq.ma]));
      else datHong((cu) => [...cu, kq.loi]);
      datDangTai((n) => n - 1);
    }
  };

  return (
    <li className="grid gap-4 py-5">
      <div className="flex items-center gap-4">
        <span aria-hidden className="size-12 shrink-0 border border-ke-dam" style={{ background: mau.hex }} />
        <span className="grid flex-1">
          <span className="text-[1.15rem] font-semibold">{mau.ten}</span>
          <span role="status" className="text-phu">
            {dangTai ? chu.dangTai(dangTai) : ds.length ? chu.so(ds.length) : chu.chuaCo}
          </span>
        </span>
        <label className="nut nut-vien px-4">
          {chu.them}
          <span className="sr-only">, {ten}</span>
          <input
            type="file"
            // Không nhận HEIC thì iPhone tự đổi ảnh sang JPEG lúc chọn.
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            aria-invalid={!!loi}
            aria-describedby={id}
            onChange={(e) => {
              const tep = [...(e.target.files ?? [])];
              e.target.value = "";
              void them(tep);
            }}
          />
        </label>
      </div>
      {ds.length > 0 && (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
          {ds.map((ma, i) => (
            <li key={ma}>
              <img
                src={`/api/anh/${ma}`}
                alt={chu.ta(i + 1, ten)}
                loading="lazy"
                className="aspect-square w-full bg-o object-cover"
              />
              <div className="flex items-center justify-between">
                {i ? (
                  <button
                    type="button"
                    className="min-h-11 underline underline-offset-4"
                    aria-label={`${chu.lenDau}, ${chu.ta(i + 1, ten)}`}
                    onClick={() => doi((cu) => [ma, ...cu.filter((x) => x !== ma)])}
                  >
                    {chu.lenDau}
                  </button>
                ) : (
                  <span className="font-semibold">{chu.chinh}</span>
                )}
                <button
                  type="button"
                  className="min-h-11 min-w-11 text-right underline underline-offset-4"
                  aria-label={`${chu.bo} ${chu.ta(i + 1, ten)}`}
                  onClick={() => doi((cu) => cu.filter((x) => x !== ma))}
                >
                  {chu.bo}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p id={id} className="font-semibold whitespace-pre-line text-loi empty:hidden">
        {[...(loi ? [loi] : []), ...hong].join("\n")}
      </p>
    </li>
  );
}
