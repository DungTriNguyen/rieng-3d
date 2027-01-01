import type { CuaHang } from "@/domain/cua-hang";
import { kenhHien, TEN_KENH } from "@/domain/kenh";
import type { DipDayDu, MonDayDu } from "@/domain/mon";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { NutNhan } from "@/features/nhan-tin";
import { thuongHieu } from "@/shared/config/brand";
import { chuTheo } from "@/shared/config/chu-theo";
import { chuTrangTin, TRANG_MENU } from "@/shared/config/trang-thong-tin";
import { Logo } from "@/shared/ui/logo";
import { LienKet } from "@/shared/ui/lien-ket";
import { NguoiBan } from "@/shared/ui/nguoi-ban";
import { NutGiaoDien } from "./nut-giao-dien";
import { NutNgonNgu } from "./nut-ngon-ngu";

const LK = "inline-flex min-h-11 items-center py-1.5 leading-snug text-phu hover:text-chu hover:underline lg:min-h-9";

const DUOI = "inline-flex min-h-11 items-center hover:underline hover:underline-offset-4";

const DE = "mb-2 font-b text-base font-semibold tracking-normal text-chu";

/** Chân trang chỉ dẫn tới vài món đầu, còn lại xem ở trang tất cả món. */
const SO_MON = 7;

type Muc = { ten: string; href: string };
type Trang = { slug: string; ten: string };

function Cot({ de, ds }: { de: string; ds: Muc[] }) {
  return (
    <div>
      <h2 className={DE}>{de}</h2>
      <ul>
        {ds.map((m) => (
          <li key={m.href}>
            <LienKet href={m.href} className={LK}>
              {m.ten}
            </LienKet>
          </li>
        ))}
      </ul>
    </div>
  );
}

type Props = { nn: NgonNgu; mon: MonDayDu[]; dip: DipDayDu[]; chinhSach: Trang[]; cuaHang: CuaHang };

export function ChanTrang({ nn, mon, dip, chinhSach, cuaHang }: Props) {
  const chu = chuTheo(nn);
  const toi = (duong: string, ds: Trang[]) => ds.map((x) => ({ ten: x.ten, href: `${duong}/${x.slug}` }));
  return (
    <footer className="bg-mon bien pt-16 pb-28 text-chu lg:pt-24 lg:pb-8">
      <div className="grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="col-span-2 lg:col-span-1">
          <h2 className={DE}>{thuongHieu.ten}</h2>
          <p className="max-w-[40ch] text-phu">{chu.chan.gioiThieu}</p>
          <h2 className={`${DE} mt-7`}>{chu.nguoiBan.de}</h2>
          <NguoiBan nn={nn} nguoiBan={cuaHang.nguoiBan} className="max-w-[40ch]" />
        </div>
        <Cot
          de={chu.chan.mon}
          ds={[...toi("/mon", mon.slice(0, SO_MON)), ...toi("/chu-de", dip), { ten: chu.chung.tatCaMon, href: "/mon" }]}
        />
        <Cot de={chu.chan.datHang} ds={TRANG_MENU.map((t) => ({ ten: chuTrangTin(t, nn).ten, href: `/${t}` }))} />
        <div>
          <h2 className={DE}>{chu.chan.nhan}</h2>
          <ul>
            {kenhHien(cuaHang.lienHe).map((k) => (
              <li key={k}>
                <NutNhan className={LK}>{TEN_KENH[k]}</NutNhan>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Logo ban="chinh" className="mt-[clamp(48px,6vw,90px)] h-auto w-full" />
      <div className="mt-7 grid gap-x-10 gap-y-3 border-t border-ke-dam pt-4 text-[.95rem] text-phu lg:grid-cols-[1fr_auto] lg:items-center">
        <ul className="flex flex-wrap gap-x-6">
          {[...toi("/chinh-sach", chinhSach), { ten: chuTrangTin("nguon-mau", nn).ten, href: "/nguon-mau" }].map(
            (m) => (
              <li key={m.href}>
                <LienKet href={m.href} className={DUOI}>
                  {m.ten}
                </LienKet>
              </li>
            ),
          )}
        </ul>
        <div className="flex items-center gap-4">
          <NutNgonNgu className={`${DUOI} font-semibold text-chu`} />
          <NutGiaoDien className="nut-tron text-chu" />
        </div>
        {mon.some((m) => m.demo) && <p className="lg:col-span-2">{chu.chung.banXemThu}</p>}
      </div>
    </footer>
  );
}
