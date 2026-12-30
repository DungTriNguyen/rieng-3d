/**
 * Đi hết các trang của web đang chạy và kiểm luật SEO ở ADR-002.
 * Chạy: npm run preview, rồi ở cửa sổ khác: npm run kiem-seo -- http://localhost:8787
 */
import { existsSync } from "node:fs";
import { get } from "node:http";
import { duongTheo, laChuViet, NGON_NGU, tachNgonNgu } from "@/domain/ngon-ngu";
import { getKho } from "@/data";
import { thuongHieu } from "@/shared/config/brand";
import { DS_TRANG } from "@/shared/config/trang-thong-tin";

if (existsSync(".env")) process.loadEnvFile(".env");
const GOC = (process.argv[2] ?? "http://localhost:8787").replace(/\/+$/, "");
const SITE = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
const THAT = process.env.DEPLOY_ENV === "production";

const loi: string[] = [];
const bao = (duong: string, cau: string) => loi.push(`${duong}: ${cau}`);
const boMa = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
const the = (html: string, re: RegExp) => [...html.matchAll(re)].map((m) => boMa(m[1] ?? ""));
const meta = (html: string, ten: string) =>
  the(html, new RegExp(`<meta (?:name|property)="${ten}" content="([^"]*)"`, "g"));

/** Chỉ mở từ trang chủ: bản tiếng Anh cũng phải có link dẫn tới thì Google mới tìm ra. */
type Trang = { duong: string; html: string; chan: boolean };
const trang = new Map<string, Trang>();
const hang = ["/"];
const thay = new Set(hang);

async function mo(duong: string) {
  const r = await fetch(GOC + duong, { redirect: "manual" });
  if (r.status !== 200) return bao(duong, `trả về ${r.status}, có link trong web trỏ tới`);
  const html = await r.text();
  const robots = [...meta(html, "robots"), r.headers.get("x-robots-tag") ?? ""].join(",");
  trang.set(duong, { duong, html, chan: robots.includes("noindex") });
  for (const href of the(html, /<a [^>]*href="([^"]*)"/g)) {
    if (!href.startsWith("/") || href.startsWith("//")) continue;
    const sach = href.split(/[?#]/)[0] || "/";
    if (!thay.has(sach)) {
      thay.add(sach);
      hang.push(sach);
    }
  }
}
while (hang.length) await Promise.all(hang.splice(0, 8).map(mo));

for (const goc of [
  "/",
  "/mon",
  ...(await getKho("vi").dsMon()).map((m) => `/mon/${m.slug}`),
  ...(await getKho("vi").dsDip()).map((x) => `/chu-de/${x.slug}`),
  ...(await getKho("vi").dsChinhSach()).map((x) => `/chinh-sach/${x.slug}`),
  ...DS_TRANG.map((x) => `/${x}`),
])
  for (const d of NGON_NGU.map((nn) => duongTheo(nn, goc)))
    if (!thay.has(d)) bao(d, "không trang nào dẫn tới, khách và Google không tìm ra");

/** Chữ khách thấy trên trang tiếng Anh, bỏ phần đã ghi rõ là tiếng Việt, tên thương hiệu, tên mẫu và câu chúc. */
const duocGiu = [thuongHieu.ten, ...(await getKho("vi").dsMon()).map((m) => m.khac.goiY)].sort(
  (a, b) => b.length - a.length,
);
const chuViet = (html: string) =>
  duocGiu
    .reduce(
      (s, x) => s.replaceAll(x, ""),
      boMa(html)
        .replace(/<(script|style)[\s\S]*?<\/\1>/g, "")
        .replace(/<(\w+)[^>]* lang="vi"[^>]*>[\s\S]*?<\/\1>/g, "")
        .replace(
          /<[^>]*>/g,
          (t) =>
            [...t.matchAll(/ (?:alt|aria-label|title|placeholder|content)="([^"]*)"/g)]
              .map((m) => `|${m[1]}`)
              .join("") + "|",
        ),
    )
    .split("|")
    .map((x) => x.trim())
    .filter(laChuViet);

const trungLap = new Map<string, string>();
const anhChiaSe = new Set<string>();
for (const { duong, html } of trang.values()) {
  const tieuDe = the(html, /<title>([^<]*)<\/title>/g);
  const moTa = meta(html, "description");
  if (tieuDe.length !== 1) bao(duong, `cần đúng một thẻ title, đang có ${tieuDe.length}`);
  else if (tieuDe[0]!.length < 15 || tieuDe[0]!.length > 65)
    bao(duong, `title dài ${tieuDe[0]!.length} ký tự, nên 15 đến 65`);
  if (moTa.length !== 1) bao(duong, `cần đúng một mô tả, đang có ${moTa.length}`);
  else if (moTa[0]!.length < 70 || moTa[0]!.length > 160)
    bao(duong, `mô tả dài ${moTa[0]!.length} ký tự, nên 70 đến 160`);
  for (const [loai, x] of [
    ["title", tieuDe[0]],
    ["mô tả", moTa[0]],
  ] as const) {
    const khoa = `${loai} ${x}`;
    if (trungLap.has(khoa)) bao(duong, `trùng ${loai} với ${trungLap.get(khoa)}`);
    else trungLap.set(khoa, duong);
  }
  const h1 = the(html, /<h1[\s>]([\s\S]*?)<\/h1>/g).length;
  if (h1 !== 1) bao(duong, `cần đúng một h1, đang có ${h1}`);
  const chuan = the(html, /<link rel="canonical" href="([^"]*)"/g);
  const { nn, duong: duongGoc } = tachNgonNgu(duong);
  const dung = SITE + (duong === "/" ? "" : duong);
  if (chuan.length !== 1 || chuan[0]!.replace(/\/$/, "") !== dung)
    bao(duong, `địa chỉ chuẩn là ${chuan.join(", ")}, phải là ${dung}`);
  if (!html.includes(`<html lang="${nn}"`)) bao(duong, `thiếu lang=${nn}`);
  const banKhac = new Map(
    [...html.matchAll(/<link rel="alternate" hrefLang="([^"]*)" href="([^"]*)"/gi)].map((m) => [m[1]!, m[2]!]),
  );
  for (const [ma, x] of [...NGON_NGU.map((x) => [x, x] as const), ["x-default", "vi"] as const]) {
    const can = (SITE + duongTheo(x, duongGoc)).replace(/\/$/, "");
    if (banKhac.get(ma)?.replace(/\/$/, "") !== can) bao(duong, `hreflang ${ma} là ${banKhac.get(ma)}, phải là ${can}`);
    if (!trang.has(duongTheo(x, duongGoc))) bao(duong, `chưa có bản ${x}`);
  }
  if (nn === "en") for (const x of new Set(chuViet(html))) bao(duong, `còn chữ tiếng Việt: ${x.slice(0, 80)}`);
  if (!meta(html, "viewport")[0]?.includes("width=device-width")) bao(duong, "thiếu viewport cho điện thoại");
  const og = meta(html, "og:image");
  if (!og.length) bao(duong, "thiếu ảnh chia sẻ");
  og.forEach((x) => anhChiaSe.add(x));
  for (const k of the(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const d = JSON.parse(k) as { "@type"?: string };
      if (!d["@type"]) bao(duong, "dữ liệu có cấu trúc thiếu @type");
      if (/aggregateRating|"review"/.test(k))
        bao(duong, "có điểm đánh giá trong dữ liệu có cấu trúc, web chưa có đánh giá thật");
    } catch {
      bao(duong, "dữ liệu có cấu trúc sai cú pháp JSON");
    }
  }
  for (const anh of html.match(/<img [^>]*>/g) ?? []) {
    if (!/ alt="/.test(anh)) bao(duong, `ảnh thiếu alt: ${anh.slice(0, 90)}`);
    if (!/ width="/.test(anh) || !/ height="/.test(anh)) bao(duong, `ảnh thiếu kích thước: ${anh.slice(0, 90)}`);
  }
}
for (const x of anhChiaSe) {
  const r = await fetch(x.replace(SITE, GOC));
  if (!r.ok || !r.headers.get("content-type")?.startsWith("image/")) bao(x, `ảnh chia sẻ không mở được (${r.status})`);
}

const sitemap = the(await (await fetch(`${GOC}/sitemap.xml`)).text(), /<loc>([^<]*)<\/loc>/g).map(
  (u) => u.replace(SITE, "") || "/",
);
const choPhep = [...trang.values()].filter((t) => !t.chan).map((t) => t.duong);
for (const d of sitemap) if (!choPhep.includes(d)) bao(d, "có trong sitemap mà bị noindex hoặc không có link tới");
for (const d of choPhep) if (!sitemap.includes(d)) bao(d, "cho lên Google mà không có trong sitemap");
if (!THAT && choPhep.length) bao(choPhep.join(" "), "bản preview mà không chặn Google");

const robots = await (await fetch(`${GOC}/robots.txt`)).text();
if (/^Disallow: \S/m.test(robots)) bao("/robots.txt", "đang chặn trang, chặn thì Google không đọc được thẻ noindex");
if (THAT !== robots.includes("Sitemap:"))
  bao("/robots.txt", THAT ? "thiếu dòng Sitemap" : "bản preview không được ghi Sitemap");

for (const nn of NGON_NGU) {
  const o = (d: string) => fetch(GOC + duongTheo(nn, d));
  const xem = duongTheo(nn, "/xem");
  if (!(await o("/xem/can-nha-nho?ten=An")).headers.get("x-robots-tag")?.includes("noindex"))
    bao(xem, "thiếu X-Robots-Tag: noindex");
  if (!meta(await (await o("/danh-sach")).text(), "robots")[0]?.includes("noindex"))
    bao(duongTheo(nn, "/danh-sach"), "danh sách riêng của từng khách mà cho lên Google");
  for (const d of ["/trang-khong-co", "/mon/khong-co", "/chu-de/khong-co"]) {
    const { status } = await o(d);
    if (status !== 404) bao(duongTheo(nn, d), `trả về ${status}, phải là 404`);
  }
}

/** Địa chỉ xem thử workers.dev phải chặn Google ở cả trang lẫn ảnh, tên miền thật thì không được chặn nhầm. */
const nhanChan = (duong: string, host: string) =>
  new Promise<string>((xong, hong) => {
    get(GOC + duong, { headers: { host } }, (r) => {
      r.resume();
      xong(String(r.headers["x-robots-tag"] ?? ""));
    }).on("error", hong);
  });
const anhTrang = the(trang.get("/")?.html ?? "", /<img [^>]*src="(\/[^"]*)"/g)[0];
if (!anhTrang) bao("/", "không thấy ảnh nào để kiểm địa chỉ xem thử");
for (const d of ["/", "/mon", ...(anhTrang ? [anhTrang] : [])]) {
  if (!(await nhanChan(d, "rieng-3d.vi-du.workers.dev")).includes("noindex"))
    bao(d, "mở qua workers.dev mà không chặn Google");
  if ((await nhanChan(d, "vi-du.vn")).includes("noindex")) bao(d, "mở qua tên miền thật mà bị chặn Google");
}

console.log(
  `Đã kiểm ${trang.size} trang, ${anhChiaSe.size} ảnh chia sẻ. Cho lên Google: ${choPhep.length}, sitemap: ${sitemap.length}.`,
);
if (loi.length) {
  console.error(`\n${loi.length} lỗi:\n- ${loi.join("\n- ")}`);
  process.exit(1);
}
console.log("Không có lỗi.");
