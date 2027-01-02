import { dinhDangTien } from "@/domain/gia";
import type { ChuMon, KieuKhac, TrangThaiMon } from "@/domain/mon";
import type { MonSua, MotMonSua } from "@/domain/mon-sua";
import type { NgonNgu } from "@/domain/ngon-ngu";
import { docSoGo, docTien } from "@/domain/so";
import type { DanhMuc } from "../chung/api";
import { AnhMau } from "./anh-mau";
import { chuMonSua } from "./chu";
import { PhanSua } from "./khung-sua";
import { taoMuc, type PropsThan } from "./muc";
import { ONhap } from "./o-nhap";

type KhoaChu = keyof typeof chuMonSua.chu.o;
type GoChu = Record<KhoaChu, string>;
type GoMon = {
  trangThai: TrangThaiMon;
  gia: string;
  cong: Partial<Record<KieuKhac, string>>;
  soNgay: [string, string];
  vi: GoChu;
  en: GoChu;
  /** Màu nào của món cũng có một dòng, chưa có ảnh thì trống. */
  anh: Record<string, string[]>;
  that: boolean;
  ngayInThu: string;
  /** Món lúc vừa mở ra, để biết có sửa gì không. */
  truoc: MotMonSua;
  /** false: món chưa từng sửa từ trang quản trị, không sửa gì thì cũng không lưu. */
  daSua: boolean;
};
type Go = Record<string, GoMon>;
type MonDm = DanhMuc["mon"][number];

const chuTien = (dong: number) => dinhDangTien(dong, "vi").replace("đ", "");
/** Ô nhiều đoạn: cứ xuống dòng là sang đoạn mới, dòng trống thì bỏ. */
const tachDong = (chu: string) =>
  chu
    .split("\n")
    .map((d) => d.trim())
    .filter(Boolean);

const raChu = ({ seo, moTa, luuY, ...con }: ChuMon): GoChu => ({
  ...con,
  // Cách nhau một dòng trống, vì trên điện thoại câu dài tự xuống dòng, không thấy đâu là hết một ý.
  moTa: moTa.join("\n\n"),
  luuY: luuY.join("\n\n"),
  "seo.tieuDe": seo.tieuDe,
  "seo.moTa": seo.moTa,
});
const tuChu = (g: GoChu): ChuMon => ({
  ten: g.ten,
  cauTa: g.cauTa,
  moTa: tachDong(g.moTa),
  deLamGi: g.deLamGi,
  cachLam: g.cachLam,
  luuY: tachDong(g.luuY),
  kichThuoc: g.kichThuoc,
  nhua: g.nhua,
  seo: { tieuDe: g["seo.tieuDe"], moTa: g["seo.moTa"] },
});

const raMon = (x: MotMonSua, dm: Pick<MonDm, "kieu" | "mau">, daSua: boolean): GoMon => ({
  trangThai: x.trangThai,
  gia: chuTien(x.gia),
  cong: Object.fromEntries(dm.kieu.map((k) => [k, x.cong[k] ? chuTien(x.cong[k]) : ""])),
  soNgay: [String(x.soNgay[0]), String(x.soNgay[1])],
  vi: raChu(x.vi),
  en: raChu(x.en),
  anh: Object.fromEntries(dm.mau.map((id) => [id, x.anh[id] ?? []])),
  that: x.that,
  ngayInThu: x.ngayInThu ?? "",
  truoc: x,
  daSua,
});

/** Có ô gõ sai thì giữ nguyên chữ sai, máy chủ sẽ báo đúng ô đó. */
const tuMon = (g: GoMon) => ({
  trangThai: g.trangThai,
  gia: docTien(g.gia),
  cong: Object.fromEntries(Object.entries(g.cong).map(([k, x]) => [k, docTien(x) ?? 0])),
  soNgay: g.soNgay.map(docSoGo),
  vi: tuChu(g.vi),
  en: tuChu(g.en),
  anh: Object.fromEntries(Object.entries(g.anh).filter(([, ds]) => ds.length)),
  that: g.that,
  ngayInThu: g.ngayInThu || null,
});

const homNay = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());

/** Ngày cập nhật nằm trong sitemap, nên chỉ đổi khi món có đổi thật. */
function luuMon(g: GoMon): object | null {
  const moi = tuMon(g);
  const dm = { kieu: Object.keys(g.cong) as KieuKhac[], mau: Object.keys(g.anh) };
  const nhuCu = JSON.stringify(moi) === JSON.stringify(tuMon(raMon(g.truoc, dm, g.daSua)));
  if (!nhuCu) return { ...moi, capNhat: homNay() };
  return g.daSua ? g.truoc : null;
}

function Than(p: PropsThan<Go>) {
  return p.con ? <MotMon key={p.con} {...p} slug={p.con} /> : <DanhSach {...p} />;
}

function DanhSach({ go, danhMuc }: PropsThan<Go>) {
  return (
    <ul className="divide-y-2 divide-ke border-y-2 border-ke">
      {danhMuc.mon.map(({ slug, ma }) => {
        const g = go[slug]!;
        const coAnh = Object.values(g.anh).filter((ds) => ds.length);
        const dau = coAnh[0]?.[0];
        const gia = docTien(g.gia);
        return (
          <li key={slug}>
            <a href={`#/mon-sua/${slug}`} className="grid grid-cols-[88px_1fr] items-center gap-x-5 py-4">
              <span className="grid aspect-square place-items-center overflow-hidden bg-o text-phu">
                {dau ? <img src={`/api/anh/${dau}`} alt="" loading="lazy" className="size-full object-cover" /> : ma}
              </span>
              <span className="grid gap-0.5">
                <span className="chu-de-muc text-[1.25rem] leading-tight">{g.vi.ten}</span>
                <span className={g.trangThai === "nhan-dat" ? "" : "font-semibold"}>
                  {chuMonSua.trangThai[g.trangThai].ten}
                  {typeof gia === "number" && `, ${dinhDangTien(gia, "vi")}`}
                </span>
                <span className="text-phu">{chuMonSua.coAnh(coAnh.length, Object.keys(g.anh).length)}</span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** Các ô dài, và lời dặn của ô có nhiều đoạn. */
const DAI: Partial<Record<KhoaChu, string>> = {
  moTa: chuMonSua.chu.nhieuDoan,
  luuY: chuMonSua.chu.nhieuDoan,
  cauTa: "",
  deLamGi: "",
  cachLam: "",
  "seo.moTa": "",
};
const O_CHU = ["ten", "cauTa", "moTa", "kichThuoc", "nhua", "deLamGi", "cachLam", "luuY"] as const;
/** Số ký tự Google hiện đủ, khớp seoSchema ở domain/mon.ts. */
const O_GOOGLE = { "seo.tieuDe": [10, 70], "seo.moTa": [60, 170] } as const;

function MotMon({ slug, go, doi, loi, danhMuc }: PropsThan<Go> & { slug: string }) {
  const g = go[slug]!;
  const dm = danhMuc.mon.find((m) => m.slug === slug)!;
  const loiO = (o: string) => loi(`${slug}.${o}`);
  const sua = (x: Partial<GoMon>) => doi((cu) => ({ ...cu, [slug]: { ...cu[slug]!, ...x } }));
  const gonTien = (x: string, dat: (chu: string) => void) => () => {
    const so = docTien(x);
    if (typeof so === "number" && chuTien(so) !== x) dat(chuTien(so));
  };
  const oChu = (nn: NgonNgu, khoa: KhoaChu, goiY: string) => (
    <ONhap
      ngonNgu={nn}
      nhan={`${chuMonSua.chu.o[khoa]}, ${chuMonSua.chu[nn]}`}
      goiY={nn === "en" && quenDich(g, khoa) ? chuMonSua.chu.xemLaiEn : goiY}
      giaTri={g[nn][khoa]}
      loi={loiO(`${nn}.${khoa}`)}
      dai={khoa in DAI}
      doi={(x) => sua({ [nn]: { ...g[nn], [khoa]: x } })}
    />
  );
  const cap = (khoa: KhoaChu, goiY: (nn: NgonNgu) => string) => (
    <div key={khoa} className="grid gap-x-8 gap-y-5 lg:grid-cols-2">
      {oChu("vi", khoa, goiY("vi"))}
      {oChu("en", khoa, goiY("en"))}
    </div>
  );

  return (
    <>
      <PhanSua de={chuMonSua.anh.de} chu={chuMonSua.anh.chu}>
        <ul className="divide-y-2 divide-ke border-y-2 border-ke">
          {danhMuc.mau
            .filter((m) => m.id in g.anh)
            .map((m) => (
              <AnhMau
                key={m.id}
                mau={m}
                ds={g.anh[m.id]!}
                loi={loiO(`anh.${m.id}`)}
                doi={(f) =>
                  doi((cu) => {
                    const mon = cu[slug]!;
                    return { ...cu, [slug]: { ...mon, anh: { ...mon.anh, [m.id]: f(mon.anh[m.id] ?? []) } } };
                  })
                }
              />
            ))}
        </ul>
        <div className="grid gap-3">
          <label className="flex min-h-11 cursor-pointer items-center gap-4">
            <input
              type="checkbox"
              role="switch"
              className="gat"
              checked={g.that}
              aria-invalid={!!loiO("that")}
              aria-describedby="that-chu"
              onChange={(e) => sua({ that: e.target.checked })}
            />
            <span className="font-semibold">{chuMonSua.that.nhan}</span>
          </label>
          <p id="that-chu" className={loiO("that") ? "font-semibold text-loi" : "text-phu"}>
            {loiO("that") ?? chuMonSua.that.chu}
          </p>
        </div>
        {g.that && (
          <ONhap
            kieu="date"
            nhan={chuMonSua.that.ngay}
            goiY={chuMonSua.that.ngayGoiY}
            giaTri={g.ngayInThu}
            loi={loiO("ngayInThu")}
            doi={(x) => sua({ ngayInThu: x })}
          />
        )}
      </PhanSua>

      <PhanSua de={chuMonSua.gia.de}>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6">
          <ONhap
            nhan={chuMonSua.gia.le}
            goiY={dm.giaTu ? chuMonSua.gia.leTu : chuMonSua.gia.leGoiY}
            giaTri={g.gia}
            loi={loiO("gia")}
            banPhim="numeric"
            donVi="đ"
            doi={(x) => sua({ gia: x })}
            roi={gonTien(g.gia, (gia) => sua({ gia }))}
          />
          {dm.kieu.slice(1).map((k) => {
            const dat = (x: string) => sua({ cong: { ...g.cong, [k]: x } });
            return (
              <ONhap
                key={k}
                nhan={chuMonSua.gia.cong[k]}
                goiY={chuMonSua.gia.congGoiY}
                giaTri={g.cong[k] ?? ""}
                loi={loiO(`cong.${k}`)}
                banPhim="numeric"
                donVi="đ"
                doi={dat}
                roi={gonTien(g.cong[k] ?? "", dat)}
              />
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6">
          {([0, 1] as const).map((i) => (
            <ONhap
              key={i}
              nhan={chuMonSua.gia[i ? "lauNhat" : "nhanhNhat"]}
              goiY=""
              giaTri={g.soNgay[i]}
              loi={loiO(`soNgay.${i}`)}
              banPhim="numeric"
              donVi={chuMonSua.gia.ngay}
              doi={(x) => sua({ soNgay: i ? [g.soNgay[0], x] : [x, g.soNgay[1]] })}
            />
          ))}
        </div>
      </PhanSua>

      <PhanSua de={chuMonSua.bay.de} chu={chuMonSua.bay.chu}>
        <div>
          <div
            role="radiogroup"
            tabIndex={-1}
            aria-label={chuMonSua.bay.de}
            aria-invalid={!!loiO("trangThai")}
            aria-describedby="bay-loi"
            className="divide-y-2 divide-ke border-y-2 border-ke"
          >
            {(Object.keys(chuMonSua.trangThai) as TrangThaiMon[]).map((t) => (
              <label key={t} className="flex min-h-18 cursor-pointer items-center gap-4 py-3">
                <input
                  type="radio"
                  name="trang-thai"
                  className="nut-tron"
                  checked={g.trangThai === t}
                  onChange={() => sua({ trangThai: t })}
                />
                <span className="grid">
                  <span className="font-semibold">{chuMonSua.trangThai[t].ten}</span>
                  <span className="text-phu">{chuMonSua.trangThai[t].chu}</span>
                </span>
              </label>
            ))}
          </div>
          <p id="bay-loi" className="mt-3 font-semibold text-loi empty:hidden">
            {loiO("trangThai")}
          </p>
        </div>
      </PhanSua>

      <PhanSua de={chuMonSua.chu.de} chu={chuMonSua.chu.chu} rong>
        {O_CHU.map((k) => cap(k, () => DAI[k] ?? ""))}
      </PhanSua>
      <PhanSua de={chuMonSua.google.de} chu={chuMonSua.google.chu} rong>
        {(["seo.tieuDe", "seo.moTa"] as const).map((k) =>
          cap(k, (nn) => chuMonSua.google.dem(g[nn][k].trim().length, O_GOOGLE[k])),
        )}
      </PhanSua>
    </>
  );
}

/** Câu tiếng Việt đã đổi mà câu tiếng Anh vẫn như cũ. */
const quenDich = (g: GoMon, khoa: KhoaChu): boolean =>
  g.vi[khoa] !== raChu(g.truoc.vi)[khoa] && g.en[khoa] === raChu(g.truoc.en)[khoa];

export const mucMonSua = taoMuc<MonSua, Go>({
  raGo: (x, { mon }) => Object.fromEntries(mon.map((m) => [m.slug, raMon(x[m.slug] ?? m.goc, m, m.slug in x)])),
  tuGo: (go) =>
    Object.fromEntries(
      Object.entries(go).flatMap(([slug, g]) => {
        const x = luuMon(g);
        return x ? [[slug, x]] : [];
      }),
    ),
  Than,
  chia: {
    ten: (go, slug) => go[slug]?.vi.ten,
    veDau: chuMonSua.veDau,
    cuaO: (o) => o.split(".")[0]!,
  },
});
