# Quy tắc cho người và AI làm trong repo này

Đọc `docs/ke-hoach.md` trước, rồi `brand/README.md` nếu đụng tới giao diện hay lời lẽ. Trả lời chủ shop bằng tiếng Việt.

- Chỉ commit, push, deploy khi chủ shop đồng ý. Mỗi việc một nhánh và PR, không đẩy thẳng `main`.
- Repo personal-3d (web Khắc) chỉ để đọc và chép. Không sửa Dozu, Pega, Time Machine, Lavish Time.
- **Repo công khai:** không để giá vốn, lợi nhuận, nhà cung cấp, thông tin khách, danh sách tên của nhóm, khóa bí mật. Bộ bàn giao và ghi chú nội bộ chỉ ở máy chủ shop, `.gitignore` đã chặn.
- Không bịa đánh giá, số đã bán, chứng nhận, thông số. Dữ liệu mẫu gắn `demo: true`.
- **Chưa bán:** đồ cho trẻ em, thú nhỏ, đèn và món có điện, đồ chịu lực hoặc chịu nóng, nhân vật có bản quyền. Muốn mở nhóm nào thì chủ shop chốt trước.
- Không dùng nhân vật, logo, ảnh của người khác khi chưa có quyền. Ảnh món là ảnh chụp thật, nền sáng. Không dùng chữ 3D dựng máy làm ảnh sản phẩm. Ảnh mượn phải ghi "Ảnh minh họa" và có tên trong `docs/nguon-anh.md`.
- Tên thương hiệu còn có thể đổi: chỉ viết ở `brand/brand.json` và `src/shared/config/brand.ts`. Mã sản phẩm, repo và Worker không mang tên thương hiệu.
- Màu, phông chữ, nét logo lấy từ `brand/`. Không viết mã màu cứng trong giao diện. Màu khách chọn chỉ dùng làm mảng màu (`--mau`, `--tren-mau`), không dùng làm màu chữ hay viền vì trắng và cam không đủ rõ.
- **Bố cục theo bộ nhận diện của Riêng, không chép bố cục web Khắc.** Code dùng chung được, còn đầu trang, chân trang, kệ món, thứ tự và hình dáng các phần phải là của Riêng: menu ở giữa, ảnh dãy nhà tràn màn hình, ảnh trắng đen chỉ món của khách có màu, ô món ghép sát nhau, khối màu của khách, logo lớn ở chân trang.
- Repo chỉ chứa bộ nhận diện đang dùng. Bộ khác để ngoài repo.
- **Techstack đã chốt:** Next.js 16 và OpenNext trên Cloudflare Workers, làm tương tự Time Machine. Next.js 16 khác các bản cũ, đọc tài liệu trong `node_modules/next/dist/docs/` trước khi viết code. Ba lỗi đã gặp ghi ở ADR-001.
- **Mobile first.** Viết giao diện cho 360 px trước rồi mở rộng. Ô nhập từ 16 px, vùng bấm từ 44 px, không có thao tác chỉ dùng được bằng rê chuột.
- **SEO là yêu cầu chính.** Trang mới phải có tiêu đề, mô tả, địa chỉ chuẩn, ảnh chia sẻ, có trong sitemap hoặc có `noindex`. Địa chỉ đã lên mạng thì không đổi, buộc phải đổi thì chuyển hướng. Từ khóa của từng trang ở mục "Trang và từ khóa" của kế hoạch.
- Đổi thư viện, kiến trúc hay nguồn dữ liệu thì ghi lý do vào `docs/adr/` trước khi code.
- Kế hoạch chỉ có một bản. Đổi gì sửa thẳng vào `docs/ke-hoach.md` và ghi nhật ký cuối file.

## Code nằm ở đâu

```
src/app → src/features → src/shared → src/domain
src/app → src/data → src/content/*.json
```

- `quan-tri/`: trang quản trị, một Worker riêng (ADR-005, `docs/quan-tri.md`). `may-chu/` là phần chạy trên Worker, `man-hinh/` là phần chạy trên trình duyệt, `chung/` là thứ hai bên cùng dùng. Lấy luật từ `src/domain` và `src/data`, không chép lại. `man-hinh/` không kéo Zod vào.
- Worker quản trị không có khối `assets`, vì có nó thì mất `ctx.access` và không kiểm được ai đang vào.
- `domain/`: luật và kiểu dữ liệu, không biết gì về React. Luật mới thì viết bài thử trong `tests/don-vi/` trước.
- `data/`: nơi duy nhất đọc `content/`. Trang đọc dữ liệu ở `app/` rồi truyền xuống, `features/` không tự đọc.
- `features/<tên>/`: chỉ dùng qua `index.ts`. `thu-chu` là phần riêng của thương hiệu, còn lại dùng chung được.
- `shared/config/`: câu chữ, thương hiệu. Không viết câu chữ thẳng trong giao diện. Link liên hệ và người bán là dữ liệu, ở `content/cua-hang.json`.
- Giá một cái chỉ tính bằng `donGia()` trong `domain/gia.ts`, đã gồm mốc số lượng. Không tự nhân `gia` ở nơi khác.
- Màu hết nhựa ghi ở `content/mau-het.json`. `dsMau()` và `mon.mau` chỉ gồm màu còn hàng, dùng cho mọi chỗ khách chọn. `dsMauHet()` và `mon.mauHet` chỉ dùng để hiện đúng link và món khách đã lưu. Món hiện màu nào thì hỏi `xetMau()` trong `domain/mau.ts`.
- Giá, chữ, số ngày, ảnh, trạng thái của món có thể bị `content/mon-sua.json` đè lên (ADR-005 mục 12), nên luôn lấy món qua `src/data`, không đọc thẳng `mon.json`. `dsMon()` chỉ gồm món đang hiện, dùng cho mọi danh sách. `dsTrangMon()` thêm cả món đã ẩn, chỉ dùng để dựng trang món.
- Ảnh chụp thật của món đăng từ trang quản trị, nằm ở R2, không đưa vào repo. Ảnh mượn của màu khác phải kèm dòng ghi màu thật của ảnh, `khung-mon.tsx` lo việc này.
- **Hai ngôn ngữ** (ADR-004): tiếng Việt ở địa chỉ gốc và là mặc định, tiếng Anh thêm `/en`. Trang viết một lần ở `src/app/_trang/`, nhận `nn`; tệp trong `(vi)` và `(en)/en` chỉ gọi lại, thêm trang thì thêm cả hai.
- Sửa chữ tiếng Việt thì sửa luôn bản tiếng Anh cùng tên: `src/content/en/*.json`, `src/shared/config/*.en.ts`. Thiếu câu thì build dừng.
- Link trong web dùng `LienKet`, không dùng `next/link`. Chữ ở phần chạy trên trình duyệt lấy bằng `useChu()`.
- Trang mới lấy tiêu đề và mô tả từ `pageMetadata()`, luật lên Google ở `domain/len-google.ts`.
- Phông Archivo là một tệp hai trục. Tiêu đề và tên khách dùng bản rộng qua lớp `chu-de-muc` hoặc thẻ `h1` tới `h3`.
- Màu khách chọn nằm ở `<html data-mau>`, CSS sinh từ `mau-nhua.json` trong `shared/lib/css-mau.ts`. Đổi màu bằng `datMau()`, không tự đặt `--mau`. Ảnh minh họa có `theoMau: true` phải đủ tệp `<tên>-<mã màu>`, đặt `absolute` trong khung.
- Không dùng CSS module, vì bộ xử lý Tailwind đang nhận mọi tệp `.css`.

## Trước khi commit

```bash
npm run typecheck && npm run lint && npm test
npm run preview                     # để chạy, mở cửa sổ khác cho hai lệnh dưới
npm run kiem-seo && npm run e2e
npm run e2e:quan-tri                # khi đụng tới quan-tri/, domain/ hoặc data/
```

Đụng tới giao diện thì tự xem ở 390 px và 1440 px. Commit theo Conventional Commits.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
