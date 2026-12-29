# ADR-001: Next.js và OpenNext trên Cloudflare Workers

- **Trạng thái:** Đã chấp nhận, 29/12/2026. Chủ shop quyết định.
- **Nguồn:** chép từ web Khắc cùng với khung code. Phần kiểm chứng bên dưới làm ở web đó, web này đã chạy lại bằng trình giả lập khi dựng khung.

## Bối cảnh

Web trưng bày, khách nhắn tin để chốt. Cần chạy trên Cloudflare Workers, cần Google đọc tốt, và một shop nhỏ phải tự nuôi được lâu dài. Chủ shop đã có web Khắc và ba web khác chạy Next.js với OpenNext (Dozu, Pega, Time Machine) và một web chạy vinext (Lavish Time).

## Các hướng đã xét

| | Next.js với OpenNext | vinext |
|---|---|---|
| Khung | Next.js chính thức | Viết lại phần lớn cách dùng của Next.js trên Vite, chưa bảo đảm đủ mọi tính năng |
| Kinh nghiệm có sẵn | Ba web, trong đó Time Machine có sẵn bộ SEO | Một web |
| Hướng của Cloudflare | Vẫn hỗ trợ, bản gần nhất ngày 18/12/2026 | [Khuyên dùng cho dự án Next.js mới](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) |
| Điểm yếu | Thêm một bước chuyển đổi sau khi build. `proxy.ts` còn thử nghiệm | Cách làm khác với ba web kia, phải viết lại phần cấu hình và kiểm tra |

## Quyết định

- Dùng Next.js 16.5.3 (App Router), `@opennextjs/cloudflare` 1.21.2, Wrangler 4.177, làm tương tự Time Machine.
- Không dùng Next.js dưới 16.5.2, vì [bản vá bảo mật ngày 15/12/2026](https://nextjs.org/blog/december-2026-security-release) chỉ có từ bản này trở lên trong dòng 16.
- TypeScript 6.0.3 và ESLint 9, vì `eslint-config-next` 16.5.3 chỉ nhận TypeScript dưới 6.1, còn các bộ luật đi kèm mới khai báo hỗ trợ tới ESLint 9.
- Trang công khai dựng sẵn lúc build, phục vụ từ bộ nhớ đệm tĩnh của OpenNext. Chưa bật Cache Components. Bản đầu không có `proxy.ts`.

## Đã kiểm chứng

Ngày 29/12/2026 dựng một bản nhỏ ngoài repo và chạy bằng trình giả lập của Cloudflare. Trang chủ, trang dịp, trang món, link thiết kế có tham số, sitemap, robots, 404 và chuyển hướng đều chạy đúng. **Chưa thử trên máy chủ thật của Cloudflare.**

Ba lỗi gặp khi thử, đã thành quy tắc:

1. Kiểm `SITE_URL` trong code trang làm mọi trang ra lỗi 500 khi chạy, dù build vẫn xanh. Phải kiểm trong `next.config.ts`.
2. Chạy thẳng `wrangler` thì các trang dựng sẵn không được chép vào bộ nhớ đệm. Phải dùng `opennextjs-cloudflare preview` và `opennextjs-cloudflare deploy`.
3. Ép `force-static` cho trang đọc tham số trên link thì React báo lỗi khi mở trang.

## Hệ quả

- **Dễ hơn:** dùng lại cấu hình, kiến trúc tầng, bộ hàm SEO và cách đưa lên của Time Machine. Một cách làm cho nhiều web.
- **Khó hơn:** thêm món hoặc đổi mùa phải build và đưa lên lại, cho tới khi có trang quản trị. Riêng Next.js và React đã chiếm khoảng 137 KB JavaScript nén.
- **Xem lại khi:** OpenNext ngừng theo kịp Next.js, hoặc khi làm trang quản trị. Code giữ đúng chuẩn Next.js để còn đường đổi.
