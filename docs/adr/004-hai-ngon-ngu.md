# ADR-004: Hai ngôn ngữ, tiếng Việt ở gốc và tiếng Anh ở /en

- **Trạng thái:** Đã chấp nhận, 29/12/2026. Chủ shop yêu cầu có tiếng Anh, mặc định là tiếng Việt.

## Bối cảnh

- Khung code này chép từ web Khắc, đã chạy sẵn hai ngôn ngữ.
- Trang công khai phải dựng sẵn lúc build. Bản đầu không có `proxy.ts` vì OpenNext còn ghi phần này là thử nghiệm.
- Time Machine dùng `next-intl`, có `proxy.ts` và địa chỉ tiếng Anh dịch riêng. Web đó có trang nhiều chữ hơn, còn web này chỉ có hai ngôn ngữ và 13 loại trang.

## Quyết định

1. **Tiếng Việt giữ nguyên địa chỉ, tiếng Anh thêm `/en` ở đầu**, phần sau giống hệt. `/mon/ten-dung` có bản `/en/mon/ten-dung`. Nhờ vậy nút đổi ngôn ngữ, link xem thử, danh sách đã lưu và mã đối chiếu dùng chung, không cần bảng tra địa chỉ.
2. **Không tự chuyển trang theo ngôn ngữ của máy.** Mặc định là tiếng Việt, khách tự bấm đổi. Google cũng khuyên như vậy.
3. **Không thêm thư viện, không thêm `proxy.ts`.** Hai nhóm route `(vi)` và `(en)` có khung `<html lang>` riêng, cùng gọi một bộ trang ở `src/app/_trang/`. Mỗi trang nhận `nn`.
4. **Chữ giao diện** nằm ở `src/shared/config/*.ts` và `*.en.ts`. Kiểu dữ liệu của bản tiếng Anh lấy từ bản tiếng Việt, thiếu một câu là không build được. Điện thoại chỉ tải chữ của ngôn ngữ đang xem.
5. **Nội dung** tiếng Việt là bản gốc. `src/content/en/*.json` chỉ chứa phần chữ đã dịch, ghép đè lên bản gốc lúc đọc. Giá, số ngày, ảnh, giấy phép không lặp lại nên không thể lệch nhau. Còn sót câu tiếng Việt trong bản tiếng Anh thì build dừng.
6. **Google:** mỗi trang có địa chỉ chuẩn của chính nó và cặp `hreflang` vi, en, `x-default` là bản tiếng Việt. Hai bản lên Google cùng một luật.
7. **Trang 404** dùng `global-not-found.tsx` của Next.js 16, viết cả hai ngôn ngữ, vì hai nhóm route không có khung chung.

## Đã cân nhắc

| Cách | Vì sao không chọn |
|---|---|
| Làm y như Time Machine với `next-intl` | Phải có `proxy.ts` chạy trước mỗi trang, thêm một thư viện, trong khi web chỉ cần thêm tiền tố |
| Dịch cả địa chỉ, ví dụ `/en/items/jewellery-box` | Đẹp hơn cho Google bản tiếng Anh, nhưng phải giữ hai bộ địa chỉ và bảng chuyển hướng cho từng món. Có thể thêm sau |
| Đổi chữ ngay trên trang bằng JavaScript | Google không thấy bản tiếng Anh, tải thừa chữ cả hai thứ tiếng |

## Hệ quả

- Thêm hoặc sửa món, bài viết, chính sách thì sửa cả tệp cùng tên trong `src/content/en/`. Số đoạn, số ý hai bên phải bằng nhau.
- Đổi ngôn ngữ thì trình duyệt tải lại cả trang, vì hai khung `<html>` khác nhau. Tên đã gõ và danh sách đã lưu vẫn còn.
- `globalNotFound` còn là tính năng thử nghiệm của Next.js. Nâng bản thì kiểm lại trang 404.
- Giá vẫn là tiền Việt, chỉ giao trong Việt Nam.
