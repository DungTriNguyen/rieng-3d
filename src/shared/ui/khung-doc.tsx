import type { ReactNode } from "react";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { JsonLd } from "@/shared/lib/json-ld";
import { duongDanLd } from "@/shared/lib/seo";
import { DuongDan, type Buoc } from "./duong-dan";

type Props = { nn: NgonNgu; buoc: Buoc[]; tieuDe: string; moDau: string; canhDau?: ReactNode; children: ReactNode };

/** Khung của mọi trang để đọc: đường dẫn, tiêu đề, câu mở đầu. */
export function KhungDoc({ nn, buoc, tieuDe, moDau, canhDau, children }: Props) {
  return (
    <div className="bien pt-3 pb-24 lg:pb-32">
      <JsonLd data={duongDanLd(buoc, nn)} />
      <DuongDan nn={nn} buoc={buoc} />
      <header className="mt-4 grid gap-x-[5vw] gap-y-6 lg:mt-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <div>
          <h1>{tieuDe}</h1>
          <p className="mt-4 max-w-[56ch] text-[1.15rem]">{moDau}</p>
        </div>
        {canhDau}
      </header>
      {children}
    </div>
  );
}

/** Một mục: màn rộng thì tiêu đề nằm bên trái, chữ bên phải để dòng không quá dài. */
export function MucDoc({ de, ta, id, children }: { de: string; ta?: string; id?: string; children?: ReactNode }) {
  return (
    <section
      id={id}
      className="mt-14 grid gap-x-[5vw] gap-y-5 border-t border-ke pt-7 lg:mt-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:pt-9"
    >
      <div>
        <h2 className="text-[clamp(1.35rem,2.2vw,1.9rem)]">{de}</h2>
        {ta && <p className="mt-3 max-w-[44ch] text-phu">{ta}</p>}
      </div>
      <div className="grid max-w-[72ch] content-start gap-5">{children}</div>
    </section>
  );
}

export function YDoc({ ds }: { ds: readonly string[] }) {
  return (
    <ul className="y-doc">
      {ds.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}
