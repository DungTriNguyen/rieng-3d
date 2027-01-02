# Trang quản trị: cài một lần, dùng hằng ngày

Lý do chọn cách làm này ghi ở [ADR-005](adr/005-trang-quan-tri.md). Các bước cài làm trên [Cloudflare](https://dash.cloudflare.com), theo đúng thứ tự.

## Cài lần đầu

1. **Bật Zero Trust và R2.** Cả hai bắt khai thẻ, phần miễn phí không trừ tiền. Zero Trust chọn gói **Free**.
2. **Tạo Worker cho trang quản trị.** Workers & Pages → Create → Import a repository → chọn repo này, rồi điền:

   | Ô | Điền |
   |---|---|
   | Tên Worker | `rieng-3d-quan-tri` |
   | Nhánh chính | `main` |
   | Build command | `npm run build:quan-tri` |
   | Deploy command | `npx wrangler deploy -c quan-tri/wrangler.jsonc` |
   | Root directory | để trống |
   | Build nhánh khác `main` | tắt |

   Kho dữ liệu D1 và thùng R2 tự tạo ở lần này. Nhật ký build báo không thấy thùng thì vào R2 → Create bucket, đặt đúng tên `rieng-3d-noi-dung`, rồi bấm build lại. Nếu nhật ký build báo thiếu quyền D1: mở My Profile → API Tokens, sửa khóa mà Worker này đang dùng, thêm quyền **Account, D1, Edit**, rồi bấm build lại.
3. **Khóa cửa.** Worker `rieng-3d-quan-tri` → tab **Access** → Protect this Worker behind Access → All traffic → cho phép **Cloudflare account**. Đừng chọn Email domain với `gmail.com`, vì như vậy ai có Gmail cũng qua được lớp này.
4. **Tạo lệnh dựng lại web khách.** Worker `rieng-3d` → Settings → Builds → Deploy Hooks → tạo một cái cho nhánh `main`, chép link. Link này là bí mật, ai có cũng bắt web dựng lại được.
5. **Đặt hai biến cho trang quản trị.** Worker `rieng-3d-quan-tri` → Settings → Variables and Secrets, loại **Secret**. Chọn loại thường thì lần đưa code sau sẽ bị xóa.

   | Tên | Giá trị |
   |---|---|
   | `EMAIL_QUAN_TRI` | Email dùng đăng nhập Cloudflare. Nhiều người thì cách nhau bằng dấu phẩy |
   | `DEPLOY_HOOK` | Link ở bước 4 |

6. **Thử.** Mở địa chỉ `workers.dev` của `rieng-3d-quan-tri`, đăng nhập, điền link Zalo, bấm Lưu rồi Đưa lên web. Khoảng 2 phút sau trang phải tự đổi sang “Khách đang thấy bản mới nhất”.

Chưa làm xong bước 3 và 5 thì trang không cho ai vào, kể cả chủ shop.

## Dùng hằng ngày

- **Lưu** chỉ giữ bản nháp, khách chưa thấy. **Đưa lên web** thì khách mới thấy, sau khoảng 1 đến 2 phút.
- Màu cam trong trang này chỉ có một nghĩa: chỗ đó đã sửa mà khách chưa thấy.
- Trang báo “Web chưa nhận bản số …” là nội dung đã lưu nhưng web khách chưa dựng lại. Bấm Dựng lại web. Vẫn không được thì mở nhật ký build của Worker `rieng-3d`, tìm dòng bắt đầu bằng “nội dung:” hoặc “Chưa lấy được nội dung”.

### Sửa được gì

| Mục | Khi nào dùng | Web khách đổi thế nào |
|---|---|---|
| Món và ảnh | In thử xong một món, chụp ảnh xong, đổi giá, đổi số ngày, sửa chữ, ngưng bán | Xem mục “Món và ảnh” bên dưới |
| Màu nhựa còn hàng | Hết một cuộn nhựa thì gạt tắt, có lại thì gạt bật | Màu đó biến mất khỏi mọi chỗ chọn. Link khách đã gửi từ trước vẫn mở được, có câu “Màu đỏ đang tạm hết”. Phải còn ít nhất một màu |
| Giá đặt nhóm | Chốt giá đặt từ 10, 30, 50, 100 cái. Gõ `45.000` hoặc `45k` đều được | Hiện trong bảng giá, tổng tiền tự lấy theo mốc. Để trống thì bảng ghi “chưa có giá” và vẫn tính theo mốc dưới |
| Điều khoản | Tiền cọc, số lần sửa hình, ngày giao, hạn báo lỗi, sai số, cạnh in dài nhất | Mọi trang và câu hỏi nhắc tới con số đó đều đổi theo, cả bản tiếng Anh |
| Liên hệ và người bán | Có link Zalo, có tên và địa chỉ người bán | Nút nhắn shop, chân trang, trang liên hệ |

Ở mục Điều khoản, gạt “Tôi đã chốt các con số này” thì các trang bỏ dòng “Bản nháp”. Con số gốc đang là số tạm, nên chỉ gạt khi đã xem hết.

### Món và ảnh

**Chụp ảnh.** Mỗi màu chụp một tới vài tấm, chụp ngang, nền sáng, món nằm giữa và chừa khoảng trống quanh món. Các màu cùng một góc thì lúc khách đổi màu trông như món tự đổi màu. Cạnh ngắn của ảnh phải từ 900 điểm ảnh, ảnh điện thoại nào cũng đủ. Trang tự thu nhỏ ảnh và bỏ vị trí chụp ghi trong ảnh trước khi gửi, nên không cần sửa trước.

**Tải ảnh.** Mở món, tìm đúng màu, bấm Thêm ảnh. Ảnh đầu tiên của mỗi màu là ảnh chính, bấm Lên đầu để đổi. Chưa chụp đủ màu vẫn lưu và đưa lên được.

**Gạt “Món này đã in thử”** khi có món thật trên tay và ít nhất một ảnh chụp. Từ lúc đó:

- Web bỏ mọi ảnh minh họa của món, bỏ chữ “dự kiến” ở giá, và cho món lên Google khi web đã mở thật.
- Màu chưa chụp thì hiện ảnh của màu gần nhất, kèm dòng “Ảnh chụp màu cam”.
- Nên xem lại giá, kích thước, số ngày trước khi gạt, vì các số đang có đều là số tạm.

**Ẩn món.** Món biến khỏi mọi danh sách và khỏi Google. Ai còn giữ link thì vẫn mở được, trang ghi là đang tạm ngưng. Trang nhóm món nào còn dưới 3 món nhận đặt thì tự ẩn theo, nên với 4 món hiện giờ, ẩn một món có thể làm mất một trang nhóm.

**Chữ.** Mỗi ô tiếng Việt có ô tiếng Anh đi kèm. Đổi câu tiếng Việt thì trang nhắc xem lại câu tiếng Anh.

**Chưa sửa được ở đây:** thêm món mới, cỡ chữ và số ký tự khách khắc được, địa chỉ trang. Các phần này gắn với mẫu in nên làm trong repo, xem “Thêm hoặc sửa món” ở `README.md`.

## Cho người sửa code

- Chạy trên máy: tạo `quan-tri/.dev.vars` có dòng `EMAIL_QUAN_TRI=chu-shop@example.com`, rồi `npm run quan-tri`, mở http://localhost:8790. Người đăng nhập giả nằm ở `access.dev` trong `quan-tri/wrangler.jsonc`.
- Kiểm bằng trình duyệt: `npm run e2e:quan-tri`.
- Cho sửa thêm một tệp trong `src/content/`: thêm tên vào `src/domain/tep-sua.ts`, lược đồ vào `quan-tri/may-chu/api.ts`, chữ vào `quan-tri/man-hinh/chu.ts`, rồi viết màn hình và thêm vào `MUC` trong `quan-tri/man-hinh/ung-dung.tsx`.
- `mon-sua.json` khác các tệp còn lại: chỉ chứa món đã lưu từ trang quản trị, chép đè lên `mon.json` lúc đọc (`src/domain/mon-sua.ts`). `demo` trong `mon.json` cứ để `true`, chủ shop gạt “đã in thử” là đè lên.
- Ảnh gốc nằm ở R2, tên `anh-<mã>.jpg`, không tự xóa. Ảnh bỏ khỏi món vẫn còn trong thùng để mở lại bản cũ được. Lúc build, ảnh được cắt vào `public/anh/` của máy build, không vào repo.
- Đổi bảng D1: thêm một bước ở cuối `BUOC` trong `quan-tri/may-chu/kho-nhap.ts`, không sửa bước cũ.
- Thêm trường vào lược đồ nội dung: phải có giá trị mặc định, vì bản đã lưu trên R2 chưa có trường đó.
