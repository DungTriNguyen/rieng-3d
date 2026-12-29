# ADR-003: Mở web bằng mẫu tự vẽ, mẫu của người khác phải có giấy phép

- **Trạng thái:** Đã chấp nhận, 29/12/2026. Chủ shop duyệt kế hoạch.

## Bối cảnh

- Riêng bán đồ làm theo từng người. Món chính là tên khách nên phải vẽ riêng từng đơn.
- Web Khắc dùng mẫu Creative Commons trên Printables. Cách đó nhanh, nhưng mỗi món phải ghi công, phải soát giấy phép, và ảnh là của tác giả.
- Repo này công khai, dùng đồ của người khác khi chưa được phép thì lộ ngay.

## Quyết định

1. **Bốn món đầu do shop tự vẽ**, ghi `quyenThietKe: "tu-ve"`.
2. **Vẫn giữ luật giấy phép trong code** cho sau này: chỉ nhận CC0, CC BY 4.0, CC BY-SA 4.0. Bản NC cấm bán, bản ND cấm sửa. Luật nằm ở `GIAY_PHEP` trong `src/domain/mon.ts`, sai thì build dừng.
3. **Ảnh tạm lấy từ Unsplash**, loại `tam`, trên ảnh có nhãn "Ảnh minh họa", nguồn ghi ở `/nguon-mau` và `docs/nguon-anh.md`.
4. **Món chỉ bỏ `demo` khi shop đã in thử và có ảnh chụp thật.** Còn ảnh mượn thì build dừng.

## Hệ quả

- Không vướng giấy phép của ai ở bốn món đầu. Đổi lại phải tự vẽ tệp in và tự chụp trước khi mở bán.
- Khách nhắn tệp tải trên mạng thì shop vẫn phải mở link gốc xem giấy phép.
