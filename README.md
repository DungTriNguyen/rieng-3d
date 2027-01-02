# rieng-3d

Website đồ in 3D theo yêu cầu, làm cho từng người. Khách gõ tên, chọn một màu nhựa rồi nhắn tin cho shop để chốt. Web trưng bày, không giỏ hàng, không thanh toán. Thương hiệu: **Riêng**, tên còn có thể đổi.

**Trạng thái:** kế hoạch duyệt ngày 29/12/2026, đã xong phần khách thấy, bước 1 tới 5. Trang quản trị đã xong phần nội dung, chờ cài trên Cloudflare, xem `docs/quan-tri.md`. Đã có thanh tên và màu, trang chủ, 4 món, trang món với ô gõ tên, lời nhắn soạn sẵn, link xem lại, trang màu nhựa, trang đặt nhóm, danh sách đã lưu, làm riêng theo số đo, cách đặt, hỏi đáp, liên hệ, chính sách, tiếng Việt và tiếng Anh, giao diện sáng và tối. **Giá, kích thước, số ngày làm và ảnh đều là mẫu**, web chặn Google cho tới khi có hàng thật.

Khung chép từ repo personal-3d tại commit `30fe0b7`, từ đó đi riêng.

**Techstack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, chạy trên Cloudflare Workers qua OpenNext.

## Chạy trên máy

Cần Node.js 22 trở lên.

```bash
npm install
cp .env.example .env
npm run dev          # http://localhost:3000
```

| Lệnh | Việc |
|---|---|
| `npm run dev` | Mở web để sửa, sửa là thấy ngay |
| `npm run preview` | Build rồi chạy trên trình giả lập Cloudflare, http://localhost:8787 |
| `npm run typecheck`, `npm run lint`, `npm test` | Kiểm kiểu, kiểm quy tắc code, kiểm luật và dữ liệu |
| `npm run kiem-seo` | Đi hết các trang của bản preview đang chạy, kiểm luật SEO |
| `npm run e2e` | Kiểm bằng trình duyệt thật ở sáu cỡ màn hình, kiểm tiếp cận |
| `npm run quan-tri` | Chạy trang quản trị ở máy, http://localhost:8790. Lần đầu xem `docs/quan-tri.md` |
| `npm run e2e:quan-tri` | Kiểm trang quản trị bằng trình duyệt thật |
| `npm run anh` | Thu nhỏ ảnh trong `assets-src/`, tạo ảnh chia sẻ |

## Đưa lên Cloudflare

Cloudflare tự build mỗi khi `main` có code mới. Hai biến dưới đây đặt ở Worker, **Settings → Build → Build variables and secrets**. Mục Variables and Secrets thường chỉ có tác dụng lúc web chạy, build không đọc được.

| Biến | Lúc xem thử | Khi mở web thật |
|---|---|---|
| `SITE_URL` | `https://rieng-3d.<tên tài khoản>.workers.dev` | `https://` cộng tên miền thật |
| `DEPLOY_ENV` | `preview`, chặn Google | `production` |

Hai biến được ghi cứng vào trang lúc build, nên đổi xong phải build lại. Để `SITE_URL` là `localhost` thì web vẫn mở được, nhưng gửi link qua Zalo hay Facebook sẽ không có ảnh.

Nhánh chưa gộp cũng được Cloudflare dựng thử, với bộ biến riêng. Thiếu biến thì bản thử tự dùng giá trị tạm và chặn Google. `main` chưa điền biến nào cũng vậy, nên vẫn mở xem được trước khi có tên miền. `main` mới điền một trong hai biến thì build dừng.

Địa chỉ `workers.dev` bật hay tắt theo `workers_dev` trong `wrangler.jsonc`. Bật tay trên Cloudflare thì lần đưa lên sau sẽ quay về giá trị trong tệp này.

### Nội dung sửa từ trang quản trị

Trước mỗi lần build trên Cloudflare, `scripts/lay-noi-dung.ts` lấy bản chủ shop đưa lên gần nhất và chép đè lên `src/content/` trong máy build. Tệp đang được sửa từ trang quản trị (danh sách ở `src/domain/tep-sua.ts`, hiện có `mon-sua.json`, `mau-het.json`, `gia-nhom.json`, `dieu-khoan.json`, `cua-hang.json`) thì bản trong repo chỉ còn là bản dự phòng. Riêng `mon-sua.json` chỉ chứa món chủ shop đã sửa, chép đè lên `mon.json`. Ảnh chụp đi kèm cũng tải về và cắt cỡ ở bước này.

## Thêm hoặc sửa món

**Sửa giá, chữ, số ngày, ẩn món, thay ảnh chụp thật:** làm ở trang quản trị, xem `docs/quan-tri.md`. Món nào đã lưu ở đó thì sửa các phần này trong `mon.json` không còn tác dụng.

**Thêm món mới hoặc sửa vùng khắc:** sửa dữ liệu trong `src/content/`, không phải sửa code. Ghi thiếu hoặc ghi sai thì build dừng và báo đúng chỗ.

1. Đặt ảnh vào `assets-src/`, tên không dấu, ví dụ `can-nha-nho-2.jpg`, rồi chạy `npm run anh`.
2. Chép một món trong `mon.json`, sửa lại. `dip` ghi món thuộc những nhóm nào, để trống cũng được.
3. Để `demo: true`, Google sẽ không thấy. In thử và chụp xong thì gạt “Món này đã in thử” ở trang quản trị.
4. Ghi phần chữ tiếng Anh của món vào `src/content/en/mon.json`, cùng `slug`. Giá, ảnh, số ngày không ghi lại. Thiếu câu thì build dừng và chỉ chỗ.
5. Thêm nhóm hoặc dịp mới: thêm một mục trong `chu-de.json` và gắn ít nhất ba món. Ít hơn ba món thì tự ẩn.
6. Đổi địa chỉ một trang đã lên mạng: ghi địa chỉ cũ vào `slugCu`, web tự chuyển hướng.

## Sửa chính sách, hỏi đáp

Cũng nằm trong `src/content/`, không phải sửa code.

1. Con số chung (cọc, số ngày báo lỗi, số lần sửa hình, số ngày giao) ghi một lần ở `dieu-khoan.json`. Các trang tự lấy theo.
2. Lời từng trang chính sách ở `chinh-sach.json`, câu hỏi ở `hoi-dap.json`.
3. **Chốt chính sách xong thì đổi `demo` trong `dieu-khoan.json` thành `false`.** Trước đó các trang có cam kết ghi "Bản nháp" và không lên Google. Đổi xong vẫn cần ít nhất một món thật thì Google mới thấy các trang này.
4. Sửa tệp nào thì sửa tệp cùng tên trong `src/content/en/`. Số đoạn, số ý hai bên phải bằng nhau.

5. Link Zalo, Messenger, Instagram, Telegram và tên, địa chỉ, mã số thuế người bán ghi ở `cua-hang.json`, chưa có thì để `null`. Có ít nhất một link thì web chỉ hiện các kênh có link.
6. Giá đặt từ 10, 30, 50, 100 cái ghi ở `gia-nhom.json`, chưa chốt thì để `null`. Tổng tiền trên web tự lấy theo mốc khách đã đủ số cái.
7. Hết một màu nhựa thì ghi mã màu vào `mau-het.json`, ví dụ `["do"]`. Màu đó ẩn khỏi mọi chỗ chọn, link khách đã gửi từ trước vẫn mở được.

Các mục 1, 3, 5, 6, 7 sửa được ở trang quản trị, không cần đụng tới tệp, xem `docs/quan-tri.md`.

Câu chữ trên web ghi ở `src/shared/config/`: `chu-giao-dien.ts` (nút, nhãn) và `chu-trang.ts` (từng trang).

## Tài liệu

| Cần gì | Mở |
|---|---|
| Kế hoạch website, bản duy nhất | `docs/ke-hoach.md` |
| Vì sao chọn công nghệ và cách làm này | `docs/adr/` |
| Cài và dùng trang quản trị | `docs/quan-tri.md` |
| Quy tắc khi sửa repo | `AGENTS.md` |
| Ảnh lấy ở đâu | `docs/nguon-anh.md` |
| Cách dùng logo, màu, chữ, lời lẽ | `brand/README.md` |
| Màu, chữ, cỡ logo viết sẵn cho code | `brand/brand.json`, `brand/mau.css` |

Phông Archivo dùng giấy phép SIL OFL 1.1, xem `brand/chu/OFL-archivo.txt`.
