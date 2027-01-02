# ADR-005: Trang quản trị là một Worker riêng, web khách vẫn dựng sẵn

- **Trạng thái:** Đã chấp nhận, 02/01/2027. Chủ shop duyệt hướng làm ngày 01/01/2027, chọn làm phần nội dung trước, sổ đơn để sau.

## Bối cảnh

- Chủ shop cần tự sửa giá, ảnh, link liên hệ trên điện thoại mà không đụng tới code. Chỉ một người dùng.
- Web khách đang dựng sẵn toàn bộ (ADR-001), nhờ vậy nhanh và Google đọc tốt. Không đánh đổi điều này.
- Mọi nội dung nằm ở `src/content/*.json`, có sẵn bộ kiểm bằng Zod trong `src/data`. Sai là build dừng.
- Repo công khai, nên bản nháp, email chủ shop và khóa bí mật không được nằm trong repo.
- Shop chưa có tên miền, chỉ có địa chỉ `workers.dev`.

## Quyết định

1. **Worker thứ hai `rieng-3d-quan-tri`, cùng repo, ở thư mục `quan-tri/`.** Giao diện là một trang React nhỏ dựng bằng Vite, phần máy chủ là Worker viết tay. Dùng lại `src/domain` và `src/data`, nên luật chỉ có một bản.
2. **Đăng nhập bằng Cloudflare Access**, khóa cả Worker, không cần tên miền. Worker kiểm thêm hai lớp, thiếu lớp nào cũng trả 403:
   - `ctx.access` phải có, tức Access đã cho qua. Chưa bật Access thì trang không mở được.
   - Email đăng nhập phải nằm trong biến bí mật `EMAIL_QUAN_TRI`. Lớp này chặn trường hợp luật của Access đặt rộng quá, ví dụ cho cả `@gmail.com`.
3. **Không dùng Static Assets cho Worker này.** Worker có Static Assets thì [không nhận được `ctx.access`](https://developers.cloudflare.com/workers/configuration/cloudflare-access/#ctxaccess-limitations). HTML, CSS, JS được gói thẳng vào Worker.
4. **D1 giữ chữ và số, R2 giữ tệp.** D1 có bản nháp của từng tệp nội dung và mọi bản đã đưa lên web. R2 có `ban-dang.json` là bản mới nhất, và ảnh ở phần 4. Bảng D1 tự tạo ở lần chạy đầu, vì khóa mặc định của Cloudflare Builds không có quyền D1.
5. **“Đưa lên web” là build lại web khách:** kiểm toàn bộ nội dung cả hai ngôn ngữ, lưu thành một bản có số, ghi `ban-dang.json` vào R2, rồi gọi Deploy Hook. Trước khi build, `scripts/lay-noi-dung.ts` tải bản đó đè lên `src/content/` **trong máy build**, không đụng tới git.
6. **Tệp nào đã đưa lên từ trang quản trị thì bản trong repo chỉ còn là bản dự phòng.** Danh sách tệp được sửa ở `src/domain/tep-sua.ts`, tên ngoài danh sách bị từ chối ở cả hai đầu.
7. **Web khách ghi số bản đang chạy ở `/phien-ban.json`.** Trang quản trị đọc số này để báo khách đã thấy bản mới hay chưa, không đoán theo thời gian.

### Bổ sung ngày 02/01/2027, khi làm phần cài đặt shop

8. **Màu hết hàng nằm ở tệp riêng `mau-het.json`**, chỉ gồm mã các màu đang hết, thay cho trường `conHang` trong `mau-nhua.json`. Tệp đã đưa lên từ trang quản trị sẽ đè bản trong repo, nên để chung thì lần sau thêm màu hay sửa mã màu trong repo sẽ bị bản cũ che mất.
9. **Bản đã đưa lên có thể cũ hơn danh sách món và màu trong repo.** Món mới chưa có dòng giá thì coi như trống, dòng của món hoặc màu không còn nữa thì bỏ qua. Bài thử vẫn giữ tệp trong repo đủ và đúng.
10. **Màu hết thì ẩn khỏi mọi chỗ chọn, nhưng web vẫn giữ ảnh và mã màu của nó.** Link xem lại là bằng chứng khách đã đặt gì, nên phải hiện đúng màu cũ kèm câu báo tạm hết.
11. **Ô gõ sai thì gửi nguyên chữ lên máy chủ** để bị từ chối ở đúng ô đó. Trình duyệt không tự đoán, không lặng lẽ biến thành ô trống.

### Bổ sung ngày 02/01/2027, khi làm phần món và ảnh

12. **Món sửa từ trang quản trị nằm ở tệp riêng `mon-sua.json`, chép đè lên `mon.json` lúc đọc.** Món nào chủ shop đã lưu thì giá, chữ hai ngôn ngữ, số ngày, trạng thái, ảnh của món đó lấy trọn ở đây; món chưa đụng tới vẫn lấy trong repo. Vùng khắc, mã món, địa chỉ, giấy phép không cho sửa từ trang này, vì gắn với mẫu in và code. Nhờ tách riêng, thêm món mới hay sửa vùng khắc trong repo không bị bản đã đưa lên che mất.
13. **Ảnh gốc ở R2, tên theo nội dung ảnh, không bao giờ xóa.** Trình duyệt thu ảnh về cạnh dài 1800 px và vẽ lại thành JPEG trước khi gửi, nên vị trí chụp ghi trong ảnh không lên mạng. Lúc build, `scripts/lay-noi-dung.ts` tải ảnh về rồi cắt đủ cỡ AVIF và WebP như ảnh trong repo. Ảnh đã cắt giữ trong `.next/cache`, là thư mục [Cloudflare Builds giữ lại giữa các lần build](https://developers.cloudflare.com/workers/ci-cd/builds/build-caching/), nên lần sau không cắt lại. Không dùng Cloudflare Images vì thêm một dịch vụ phải trả tiền khi vượt mức.
14. **Ảnh gắn theo màu nhựa, không bắt đủ màu.** Món mẫu: màu có ảnh thật thì dùng ảnh thật, màu chưa có vẫn dùng ảnh minh họa và ghi nhãn. Món đã in thử: bỏ hết ảnh minh họa, màu chưa chụp thì hiện ảnh của màu gần nhất và ghi rõ “Ảnh chụp màu cam”.
15. **Ẩn món thì bỏ khỏi mọi danh sách và khỏi Google, nhưng trang của món vẫn mở được**, ghi là đang tạm ngưng. Link khách đã lưu hoặc đã gửi không bị hỏng.

## Đã cân nhắc

| Cách | Vì sao không chọn |
|---|---|
| Làm trang quản trị trong chính web khách, ở `/quan-tri` | Access khóa theo cả Worker hoặc theo tên miền, mà chưa có tên miền. Lỗi ở trang quản trị có thể kéo theo web khách |
| Web khách đọc thẳng D1 mỗi lần có người mở | Mất trang dựng sẵn, chậm hơn, tốn lượt đọc, và D1 lỗi là web lỗi |
| Lưu nội dung thẳng vào GitHub | Phải giữ một khóa có quyền ghi repo, mỗi lần sửa là một commit trên repo công khai, ảnh gốc làm repo phình to |
| Thêm một web Next.js nữa cho trang quản trị | Gói miễn phí chỉ cho 10 ms CPU mỗi lượt, và phải nuôi hai bộ OpenNext |
| Tự viết đăng nhập bằng mật khẩu | Phải tự lo lưu mật khẩu, chống dò, đặt lại. Access đã lo sẵn |
| Giữ Static Assets và tự kiểm chữ ký của Access | Làm được, nhưng chủ shop phải chép thêm hai thông số và code phải kiểm khóa công khai |
| Dùng CMS có sẵn | Thêm một dịch vụ, và vẫn phải viết lại bộ kiểm tên, màu, giá theo mốc |

## Hệ quả

- **Dễ hơn:** sửa xong là lên web, không cần code. Sai thì báo ngay tại ô, không đợi build đỏ.
- **Khó hơn:** web cập nhật sau vài phút chứ không tức thì. Gói miễn phí có 3.000 phút build mỗi tháng, mỗi lúc một build. Bấm dồn thì Cloudflare gộp các lượt đang xếp hàng.
- **Thêm trường mới vào lược đồ** thì phải có giá trị mặc định, hoặc viết bước đổi dữ liệu. Nếu không, bản đã lưu trên R2 sẽ làm build dừng. Web khách lúc đó vẫn chạy bản cũ.
- **Hai Worker, hai lần nối repo.** Không đưa cả hai lên trong một lần build, vì Cloudflare Builds ép tên Worker theo Worker đang nối, sẽ ghi đè web khách.
- **Giờ CPU:** gói miễn phí cho 10 ms mỗi lượt. Xem và lưu thì nhẹ. Đưa lên web phải kiểm cả bộ nội dung, đo ở máy là khoảng 21 ms lượt đầu, 3 tới 5 ms các lượt sau. Cloudflare cho vượt khi lâu lâu mới có một lượt như vậy. Nếu bấm Đưa lên mà báo lỗi 1102 thì bỏ bước kiểm cả bộ ở đây, vì lúc build vẫn kiểm lại.
- **Chưa kiểm được trên máy chủ thật:** lệnh build có đọc được khóa của Cloudflare Builds hay không. Tài liệu chỉ nói khóa dùng để đưa lên. Nếu không đọc được thì chuyển bước build vào lệnh deploy, không phải đổi kiến trúc.
- Khi chưa lấy được bản đăng, build vẫn chạy với nội dung trong repo và ghi lời nhắc. Sau lần đưa lên đầu tiên thành công, đổi `BAT_BUOC` trong `scripts/lay-noi-dung.ts` thành `true`, để lỗi tải không làm web lùi về bản cũ.
- **Xem lại khi:** có người thứ hai cùng sửa, hoặc khi số lần build chạm giới hạn.
