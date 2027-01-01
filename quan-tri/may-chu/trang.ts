import phong from "../../brand/chu/web/archivo.woff2";
import css from "../dist/app.css.txt";
import js from "../dist/app.js.txt";

const LAU = "private, max-age=31536000, immutable";

/** Mã ngắn theo nội dung tệp, để điện thoại nhớ tệp cũ mà vẫn nhận ngay bản mới. */
async function ma(chu: string): Promise<string> {
  const bam = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(chu));
  return [...new Uint8Array(bam).slice(0, 6)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const khung = (dau: string, than: string) => `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Quản trị web</title>
${dau}
</head>
<body>${than}</body>
</html>`;
const html = (chu: string, status = 200) =>
  new Response(chu, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });

const tep = (than: string | ArrayBuffer, loai: string) =>
  new Response(than, { headers: { "content-type": loai, "cache-control": LAU } });

export async function trangTinh(duong: string): Promise<Response> {
  if (duong === "/app.js") return tep(js, "text/javascript; charset=utf-8");
  if (duong === "/app.css") return tep(css, "text/css; charset=utf-8");
  if (duong === "/archivo.woff2") return tep(phong, "font/woff2");
  if (duong !== "/") return html(khung("", '<p>Không có trang này. <a href="/">Về trang quản trị</a></p>'), 404);
  const [maJs, maCss] = await Promise.all([ma(js), ma(css)]);
  return html(
    khung(
      `<link rel="preload" href="/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/app.css?v=${maCss}">
<script type="module" src="/app.js?v=${maJs}"></script>`,
      '<div id="goc"></div><noscript>Trang quản trị cần bật JavaScript.</noscript>',
    ),
  );
}

export const trangDong = (chu: string): Response => html(khung("", `<h1>Không vào được</h1><p>${chu}</p>`), 403);
