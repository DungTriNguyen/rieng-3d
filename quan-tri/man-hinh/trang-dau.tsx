import { DS_TEP_SUA, type TepSua } from "@/domain/tep-sua";
import type { TinhTrang } from "../chung/tinh-trang";
import { chuChung, CHU_MUC, chuTinhTrang } from "./chu";

type Props = {
  tinhTrang: TinhTrang;
  daSua: TepSua[];
  /** Mục đang có chữ gõ dở, mới nằm trên máy này. */
  chuaLuu: TepSua[];
  dangDua: boolean;
  loi: string | null;
  duaLen: () => void;
};

/** Trong trang quản trị, màu của shop chỉ có một nghĩa: chỗ này đã sửa mà khách chưa thấy. */
export function TrangDau({ tinhTrang, daSua, chuaLuu, dangDua, loi, duaLen }: Props) {
  const { de, chu, nut } = chuTinhTrang(tinhTrang);
  const noi = tinhTrang.kieu === "da-sua";
  return (
    <div className="grid gap-12 pb-16">
      <section className={`khoi-tinh-trang ${noi ? "bg-nhan text-tren-nhan" : "bg-o"}`}>
        <div role="status">
          <h1>{de}</h1>
          <p className="mt-3 max-w-[38rem]">{chu}</p>
        </div>
        {nut && (
          <button type="button" onClick={duaLen} disabled={dangDua} className="nut nut-chinh justify-self-start">
            {dangDua ? chuChung.dangDua : nut}
          </button>
        )}
        {loi && (
          <p role="alert" className="bg-o p-4 font-semibold whitespace-pre-line text-loi">
            {loi}
          </p>
        )}
      </section>
      <ul className="divide-y-2 divide-ke border-y-2 border-ke">
        {DS_TEP_SUA.map((t) => (
          <li key={t}>
            <a href={`#/${t}`} className="grid gap-1 py-5">
              <span className="chu-de-muc text-[1.35rem]">{CHU_MUC[t].de}</span>
              <span className="text-phu">{CHU_MUC[t].chu}</span>
              {chuaLuu.includes(t) && <span className="mt-1 font-semibold">{chuChung.chuaLuuMuc}</span>}
              {daSua.includes(t) && (
                <span className="mt-1 inline-flex items-center gap-2 font-semibold">
                  <span aria-hidden className="size-4 bg-nhan" />
                  {chuChung.daSua}
                </span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
