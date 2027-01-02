import { chuMauHet } from "./chu";
import { PhanSua } from "./khung-sua";
import { taoMuc, type PropsThan } from "./muc";

/** Danh sách mã màu đang hết, xếp theo thứ tự bảng màu để bật rồi tắt lại thì không bị tính là đã sửa. */
function Than({ go, doi, danhMuc: { mau } }: PropsThan<string[]>) {
  const con = mau.filter((m) => !go.includes(m.id));
  return (
    <PhanSua de={chuMauHet.de} chu={chuMauHet.chu}>
      <ul className="divide-y-2 divide-ke border-y-2 border-ke">
        {mau.map((m) => {
          const coHang = con.includes(m);
          return (
            <li key={m.id}>
              <label className="flex min-h-18 cursor-pointer items-center gap-4 py-3">
                <span aria-hidden className="size-12 shrink-0 border border-ke-dam" style={{ background: m.hex }} />
                <span className="grid flex-1">
                  <span className="text-[1.15rem] font-semibold">{m.ten}</span>
                  <span className="text-phu">{coHang ? chuMauHet.con : chuMauHet.het}</span>
                </span>
                <input
                  type="checkbox"
                  role="switch"
                  className="gat"
                  aria-label={`${chuMauHet.con}, ${m.ten}`}
                  checked={coHang}
                  onChange={() => doi(mau.map((x) => x.id).filter((id) => go.includes(id) !== (id === m.id)))}
                />
              </label>
            </li>
          );
        })}
      </ul>
      <p>{con[0] ? chuMauHet.moDau(con[0].ten.toLowerCase(), con.length) : chuMauHet.hetSach}</p>
    </PhanSua>
  );
}

export const mucMauHet = taoMuc<string[], string[]>({ raGo: (x) => x, tuGo: (x) => x, Than });
