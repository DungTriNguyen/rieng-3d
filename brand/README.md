# Bộ nhận diện Riêng

Ảnh trắng đen, một màu của khách. Đầu trang web dùng nền sáng, không dùng chữ 3D dựng máy.

Riêng là của một người, không phải của số đông. Dấu mũ trên chữ ê kéo dài thành mái nhà, dấu chấm của chữ i dựng thành ống khói.

## Có gì trong thư mục

| Tệp | Dùng để làm gì |
|---|---|
| `logo/` | Logo và biểu tượng, SVG để in và làm web |
| `logo/duong-net.json` | Nét của logo, web vẽ thẳng vào trang để mái nhà đổi màu theo khách. Đổi logo thì đổi cả tệp này |
| `chu/` | Phông Archivo bản nhẹ cho web, kèm giấy phép |
| `mau.css`, `brand.json` | Màu, chữ, cỡ logo, lời lẽ, viết sẵn cho người làm web |

## Chọn logo nào

| Bản | Khi nào | Tệp |
|---|---|---|
| Bản chính | Rộng từ 26 mm hoặc 100 px | `logo/svg/logo-rieng-….svg` |
| Bản nhỏ | Rộng 15 đến 26 mm, 56 đến 100 px | `logo/svg/logo-rieng-ban-nho-….svg` |
| Biểu tượng | Ảnh đại diện, biểu tượng trình duyệt, chỗ nhỏ hơn nữa | `logo/bieu-tuong/` |

Đuôi tên tệp cho biết đặt lên nền nào: `nen-toi`, `nen-sang`, `nen-cam`, cộng thêm `den` và `trang` cho bản một màu. Chữ luôn là than hoặc trắng. Chỉ mái nhà đổi theo màu khách chọn, khi chưa có khách nào chọn thì mái màu cam.

Ảnh đại diện Zalo, Facebook, Instagram: `logo/bieu-tuong/anh-dai-dien-1080.png`.

## Màu

| Tên | Mã | Dùng cho |
|---|---|---|
| Xám giấy | `#ecebe8` | Nền trang |
| Than | `#1d1c1b` | Chữ, nền ảnh |
| Cam | `#ff9416` | Màu mặc định của shop |
| Màu khách chọn | theo `src/content/mau-nhua.json` | Thay chỗ màu cam trên cả web. Đang là 5 màu tạm: cam, đỏ, xanh lá, trắng, đen |

Cam là màu lúc khách chưa chọn. Khách chọn màu nào thì màu đó thay chỗ cam ở nút, mái nhà, ảnh món và bao bì. Màu gần trùng nền (trắng trên nền sáng, đen trên nền tối) thì nút và mái nhà có thêm viền.

Web có hai giao diện: sáng (mặc định) và tối (`<html data-giao-dien="toi">`). Mã màu ghi ở cả `mau.css` và `brand.json`, bài thử kiểm hai tệp khớp nhau.

## Chữ

Archivo bản rộng cho tiêu đề và tên khách. Archivo thường cho nội dung, giá và nút bấm. Cả hai là một phông đủ dấu tiếng Việt, giấy phép mở (SIL OFL 1.1), dùng cho việc bán hàng được và không mất tiền.

## Lời lẽ

- Nói thẳng, câu ngắn.
- Luôn nói về một người, không nói về số đông.
- Con số và giới hạn thì nói trước, đừng đợi khách hỏi.

Tránh: độc nhất vô nhị, đậm cá tính, trải nghiệm khác biệt.

## Tên gọi (tra ngày 29/12/2026)

- **Tên miền:** `rieng.vn`, `rieng.com` đã có chủ. Muốn dùng phải ghép thêm một từ rồi tra lại.
- **Nhãn hiệu:** Nhãn "Riêng" đã được đăng ký cho đồ ăn, đồ uống và quán (nhóm 30, 32, 43), hiệu lực đến 04/03/2032. Chưa thấy ở nhóm đồ trang trí. Từ này quá phổ biến, khó lên đầu Google nếu đứng một mình.
- **Trùng tên:** Chưa thấy shop đồ in 3D nào trùng tên.

Đây là tra nhanh trên kho nhãn hiệu của WIPO, phần Việt Nam. Trước khi in bao bì nên nhờ đơn vị sở hữu trí tuệ tra lại.

## Bộ này hợp với gì

- **Bán hợp nhất:** Hàng làm theo yêu cầu, đặt theo lớp hoặc đội
- **Khách tự chỉnh:** Chọn tên và màu cho cả web
- **Cần chuẩn bị:** Ảnh trắng đen đều tay, thêm ảnh màu thật của nhựa
- **Điểm yếu:** Khách khó hình dung màu thật nếu thiếu ảnh màu
