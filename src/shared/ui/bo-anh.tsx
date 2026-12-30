import type { AnhDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { chuTheo } from "@/shared/config/chu-theo";
import { Anh } from "./anh";
import { NhanAnh } from "./nhan-anh";

/** Ảnh món: điện thoại vuốt ngang, máy tính thì ảnh đầu lớn, các ảnh sau xếp dưới. Không cần JavaScript. */
export function BoAnh({ ds, nn }: { ds: AnhDayDu[]; nn: NgonNgu }) {
  const chu = chuTheo(nn);
  const nhieu = ds.length > 1;
  return (
    <div
      className="bo-anh"
      data-so={ds.length}
      {...(nhieu && { role: "group", "aria-label": chu.mon.boAnh(ds.length), tabIndex: 0 })}
    >
      {ds.map((a, i) => (
        <div key={a.tep} className="relative">
          <Anh
            anh={a}
            sizes={i === 0 ? "(min-width: 1024px) 56vw, 92vw" : "(min-width: 1024px) 28vw, 92vw"}
            uuTien={i === 0}
            className="absolute inset-0 size-full object-cover"
          />
          <NhanAnh anh={a} chu={chu} />
        </div>
      ))}
    </div>
  );
}
