# Nguồn ảnh trên web

Mọi ảnh đang dùng là **ảnh tạm của người khác**, lấy từ Unsplash theo [Giấy phép Unsplash](https://unsplash.com/license). Trước khi mở bán phải thay bằng ảnh món shop in, vì khách sẽ tin đó là hàng của shop. Danh sách khách thấy nằm ở `src/content/nguon-anh.json`, sửa ảnh thì sửa cả hai nơi.

Năm tệp đầu có đủ 5 bản màu, tên tệp là `<tên>-<mã màu>`, ví dụ `can-nha-nho-1-cam`. Màu nhuộm trên máy nên web ghi thêm "màu xem thử". Khi có ảnh thật, in và chụp đủ từng màu, đặt đúng tên tệp vào `assets-src/` rồi chạy `npm run anh`, không phải sửa code. Món nào chỉ có một ảnh chung thì bỏ `theoMau` trong `mon.json`.

| Tệp trong `assets-src/` | Dùng ở | Người chụp, ảnh gốc | Đã sửa |
|---|---|---|---|
| `day-nha-doc-*`, `day-nha-rong-*` | Đầu trang chủ, điện thoại và máy tính | [Jakub Żerdzicki](https://images.unsplash.com/photo-1743486869909-e3f40168f67d) | Cắt một căn nhà, nhân thành dãy trên nền sáng, nhuộm màu |
| `can-nha-nho-1-*` | Món Căn nhà nhỏ, nhóm Bàn làm việc | Như trên | Cắt nền tối, đặt lên nền sáng, nhuộm màu |
| `ten-dung-1-*` | Món Tên đứng | [Chưa tra được tên](https://images.unsplash.com/photo-1749675336897-976d979d461b) | Cắt nền, nhuộm màu |
| `moc-khoa-ten-1-*` | Món Móc khóa tên | [Nicolae Valera](https://images.unsplash.com/photo-1604445415362-2a9840bd5ff6) | Cắt khung, nhuộm miếng nhựa |
| `chu-cai-dau-1-*` | Món Chữ cái đầu để bàn | [Chưa tra được tên](https://images.unsplash.com/photo-1645833752297-bdd63db489f9) | Cắt nền, nhuộm màu |
| `cuon-nhua` | Phần màu nhựa ở trang chủ, ảnh chia sẻ trang làm riêng | [Jakub Żerdzicki](https://images.unsplash.com/photo-1742971239045-afabc9f7d744) | Không |

Đầu trang chủ khi chụp thật: máy ảnh đặt cố định, chỉ thay căn nhà ở giữa. Căn đó nằm lệch chỗ khác thì chỉnh vị trí nhãn tên ở `.day-nha-ten` trong `globals.css`.

Ảnh ở món Tên đứng và Móc khóa tên không phải đúng loại món đó, chỉ giữ chỗ.
