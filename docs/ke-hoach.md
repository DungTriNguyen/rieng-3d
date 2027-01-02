# Kế hoạch web Riêng

29/12/2026 · **dung đã duyệt lúc 23:15 ngày 29/12/2026.** Đây là bản kế hoạch duy nhất, đổi gì sửa thẳng vào đây.

Lấy khung web Khắc, mở web với 4 món tự vẽ và 5 màu nhựa, cửa vào chính từ Google là trang đặt nhóm và trang làm theo yêu cầu.

## Đã chốt

dung đồng ý cả 8 đề xuất. Câu 4 (máy in, màu nhựa) và 7 (link liên hệ) đang làm theo mức tạm, còn chờ thông tin thật.

| # | Câu hỏi | Chốt |
| --- | --- | --- |
| 1 | Giữ tên “Riêng”, ghép thêm chữ, hay đổi hẳn? | Giữ “Riêng”, luôn ghi kèm “đồ in 3D theo yêu cầu”. Chưa mua tên miền, chưa in bao bì |
| 2 | Chuyển từ khóa “in 3D theo yêu cầu” và nhóm móc khóa từ Khắc sang Riêng? | Chuyển. Không có hai nhóm này thì Riêng gần như không có cửa vào từ Google |
| 3 | Đầu trang chủ đổi sang ảnh nền sáng, bỏ đoạn chữ 3D dựng máy? | Đổi. Khắc cũng vừa bỏ chữ dựng máy và chuyển nền sáng |
| 4 | Tự in hay đặt xưởng, máy gì, khổ bao nhiêu, đang có màu nhựa nào? | Tạm tính máy FDM khổ 256 mm, 5 màu: cam, đỏ, xanh lá, trắng, đen |
| 5 | Có nhận dựng hình theo số đo không, ai dựng? | Nhận món đơn giản, báo phí dựng trước khi làm |
| 6 | Mở web khi nào? | Cuối tháng 3/2027: sau Khắc (28/2), trước Bày Biện (cuối tháng 4) |
| 7 | Zalo, Messenger, Instagram, Telegram: chung với Khắc hay riêng? | Zalo dùng chung, trang mạng xã hội để riêng. Chưa có link thì hiện nút chép lời nhắn |
| 8 | Cọc, đổi trả, giao hàng? | Như bản nháp của Khắc: cọc 50%, báo lỗi trong 7 ngày, sửa hình 2 lần, giao 1 đến 3 ngày |

## Hàng mở web

Riêng giữ hàng làm theo yêu cầu: tên dựng khối, đồ cho cả nhóm, đồ theo số đo. Mở web với 4 món tự vẽ, để không vướng giấy phép mẫu và chụp kịp.

| Mã | Món | Khắc tên | Đặt theo nhóm |
| --- | --- | --- | --- |
| P6-01 | Căn nhà nhỏ, hình của thương hiệu | Có | Có |
| P6-02 | Tên đứng, chữ và đế liền khối | Chính là tên | Không |
| P6-03 | Móc khóa tên | Chính là tên | Có |
| P6-04 | Chữ cái đầu để bàn | Một chữ | Có |

- **Theo số đo** không bán thành món. Trang làm riêng kể ba loại việc: khay chia ngăn, giá kê, nắp hoặc nút thay thế.
- **Giá, cỡ, số ngày** lấy theo lần in thử thật. Trước đó để số tạm, có nhãn mẫu.
- **Chưa bán:** đồ cho trẻ em, thú nhỏ, đèn, món có điện, đồ chịu lực hoặc chịu nóng, nhân vật có bản quyền.

**Ranh giới với ba web kia:** Khắc giữ bảng tên, hộp, tân gia, chữ Phúc. Bày Biện giữ đồ decor theo kệ. Nhận Nhé giữ hộp quà gói sẵn. Cả nhóm tự dùng thì về Riêng, có hộp và thiệp để tặng thì về Nhận Nhé. Khắc đang có sẵn một món móc khóa khắc tên (P3-08), món đó sẽ thôi nhắm từ khóa, việc sửa làm bên project Website 3D.

## Trang và từ khóa

Hai trang bán hàng chính là `/lam-rieng` và `/dat-nhom`. Mỗi trang nhắm một từ khóa chính, không trùng trang nào của Khắc (sau khi chuyển ở câu 2) và Bày Biện. Kế hoạch Nhận Nhé chưa có để so.

| Trang | Từ khóa chính | Lượt tìm mỗi tháng | Từ đi kèm |
| --- | --- | --- | --- |
| `/` | Riêng, đồ in 3D theo yêu cầu (tên shop) | chưa tra |  |
| `/lam-rieng` | in 3D theo yêu cầu | 1.600 | dịch vụ in 3D 390 |
| `/dat-nhom` | móc khóa theo yêu cầu | 390 | làm móc khóa theo yêu cầu 320 |
| `/mon/moc-khoa-ten` | móc khóa chữ cái | 320 | móc khóa in 3D 260, móc khóa khắc tên 140, móc khóa tên 140 |
| `/mau-nhua` | nhựa PLA | 720 | nhựa PETG 590 |
| `/mon/ten-dung` | chữ in 3D | chưa tra | chữ nổi trang trí |

Số liệu: Google Ads qua DataForSEO, Việt Nam, 12/2025 đến 11/2026, tra ngày 29/12/2026, đã làm tròn.

- “In 3D” có 5.400 lượt nhưng người tìm có thể đang cần máy, tệp hoặc tin tức, nên không giao làm từ khóa chính.
- “In 3D theo yêu cầu Hà Nội” (320) và “HCM” (260): chỉ nhắc nơi shop làm việc thật. Không làm trang theo tỉnh.
- **Trang khác:** `/mon`, `/mon/[slug]`, `/chu-de/[slug]`, `/cach-dat`, `/hoi-dap`, `/lien-he`, `/nguon-mau`, `/chinh-sach/[slug]`. Nhóm dưới 3 món tự ẩn.
- **Không lên Google:** `/xem/[slug]`, `/danh-sach`, và toàn bộ web khi còn dữ liệu mẫu.
- Có bản tiếng Anh ở `/en` như Khắc, mặc định tiếng Việt.

## Khách thấy và làm gì

### Trang chủ

1. Dãy nhà xám nhạt giữa ban ngày, một căn mang màu và tên khách: “Cả dãy giống nhau. Căn này của An.”
2. Cả kệ, một màu của bạn: các món đổi màu theo.
3. Mỗi người một tên: dán danh sách, ra một dãy móc khóa, dẫn sang trang đặt nhóm.
4. Tên bạn, in thành khối: ảnh chữ in thật, kèm hình phẳng ghi “Hình soát chữ”.
5. Các màu nhựa đang có, ảnh nhựa thật.
6. Cần thứ chưa ai bán: dẫn sang trang làm riêng.
7. Hỏi trước khi đặt, và liên hệ.

Phần “Một cái cũng làm” và lịch làm hàng chuyển về `/cach-dat`, phần vân lớp in về `/mau-nhua`. Trang chủ web mẫu dài khoảng 13 màn hình điện thoại, mục tiêu là còn 8.

### Thanh tên và màu

- Gõ tên thì chữ đổi ngay. Chọn màu thì món, nút chính và mái nhà trên logo đổi theo.
- Tên và màu nhớ trên máy khách. Có nút “Về màu của shop”.
- Tên không vừa món thì giữ nguyên, báo dài quá bao nhiêu, và chưa cho gửi. Đo theo bề rộng thật của chữ, không đếm ký tự.
- Món không có màu khách chọn thì nói rõ và mời màu gần nhất.
- Màu khách chỉ dùng làm mảng màu, không làm màu chữ. Nút trắng và nút vàng có thêm viền than để thấy được trên nền sáng.

### Đặt nhóm

- Dán được từ Excel và Zalo, tự bỏ số thứ tự. Không bao giờ tự cắt tên.
- Báo tại chỗ: tên trùng, tên quá dài, ký tự không in được. Tối đa 200 tên một lần, quá thì báo rõ.
- Chọn một màu chung hoặc màu từng người. Lời nhắn ghi đủ ai màu nào.
- Danh sách chỉ nằm trên máy khách và trong khung chat, không lên máy chủ, không vào link.

Thử web mẫu với bốn dòng có đánh số, lời nhắn ra “1. An, 2. Nguyễn Ph, 3. An, Bình 😀”: dính số thứ tự, cụt tên, không báo trùng. Phần này phải viết lại từ đầu.

### Làm theo số đo

Khách điền loại món, ba kích thước, nơi để, có chịu lực không, ngày cần, tầm giá. Trang ghi phí dựng hình, số lần sửa, sai số và món shop không nhận. Ảnh gửi trong khung chat.

## Ảnh đổi màu: chụp thật từng màu

Đây là chỗ kế hoạch này khác bộ bàn giao. Bàn giao nhuộm màu lên ảnh trắng đen. Chốt: in và chụp thật từng màu, khách chọn màu nào thì web hiện đúng ảnh màu đó.

| Cách | Được | Mất |
| --- | --- | --- |
| A. Nhuộm màu lên ảnh trắng đen | Chụp ít, thêm màu mới rất nhanh | Màu sẫm hơn nhựa thật, trắng và đen không ra, phải thử trên từng loại điện thoại |
| **B. Chụp thật từng màu (đã chọn)** | Khách thấy đúng món sẽ nhận, chạy trên mọi máy | 4 món × 5 màu là 20 ảnh, thêm màu phải in và chụp thêm |
| C. Lai: trắng và đen chụp thật, còn lại nhuộm | Bớt được số bản in | Hai kiểu ảnh cạnh nhau dễ lệch tông |

Ý “cả dãy xám, một căn có màu” vẫn giữ được, vì dãy nhà in thật bằng nhựa xám nhạt. Đặt máy ảnh cố định, chỉ thay căn ở giữa là có 5 ảnh khớp nhau.

- Trong lúc chưa có ảnh shop, ảnh tạm được nhuộm sẵn khi dựng web, gắn nhãn “Màu xem thử”. Có ảnh thật thì thay tệp, không sửa code.
- Máy khách chỉ tải ảnh của màu đang chọn. Ảnh màu cam nằm sẵn trong trang, nên tắt JavaScript vẫn thấy món.

## Kỹ thuật

Chép khung web Khắc một lần rồi đi riêng: Next.js 16.5.3, React 19.3.1, OpenNext 1.21.2 trên Cloudflare Workers. Chép từ `main` tại commit `30fe0b7`, bản đã gộp Men ngọc, nền sáng và bỏ chữ dựng máy, nên đỡ việc hơn lần lắp thử trong bàn giao.

- **Repo và Worker:** repo [rieng-3d](https://github.com/DungTriNguyen/rieng-3d), công khai, thư mục trên máy `D:\rieng-3d` (dung chốt 29/12/2026). Tên Worker `rieng-3d`. Trong code, tên thương hiệu chỉ nằm ở `brand/`. Bộ bàn giao chỉ để trên máy, không đưa lên GitHub.
- **Giữ:** cấu hình, SEO, hai ngôn ngữ, sáng tối, danh sách đã lưu, mã đối chiếu, cách đo chữ, bộ kiểm thử.
- **Sửa:** dữ liệu món (mã `P6`, ảnh theo màu, giá theo số lượng), lời nhắn, trang làm riêng, logo thành SVG đổi màu mái.
- **Viết mới:** thanh tên và màu, danh sách tên, trang chủ, `/dat-nhom`, `/mau-nhua`. Luật chọn màu và tách danh sách viết bài thử trước.
- **Bỏ:** toàn bộ món, ảnh, bài gợi ý của Khắc, và mọi phần chữ 3D của web mẫu.
- **Màu khách chọn** chỉ đổi hai biến màu, chỉ nhận mã có trong danh sách. HTML dựng sẵn luôn là cam và không có tên.
- **Link xem lại** có tên khách, nên không cho lên Google và máy chủ không ghi lại địa chỉ khách mở.

**Sửa trong bộ nhận diện khi dựng:** đỏ và trắng đang ghi hai mã khác nhau giữa hai tệp, đo lại theo nhựa thật. Viền ô nhập đạt 2,99:1, đổi sang `#84807b` là đạt 3,29:1. Tên bảng màu gom về một bộ.

**Mức phải đạt:** LCP dưới 2,5 giây, INP dưới 200 ms, CLS dưới 0,1, ảnh màn đầu trên điện thoại dưới 300 KB, không tràn ngang từ 360 tới 1440 px, axe không lỗi. Các dòng còn lại theo mục “Tiêu chí đạt” của bàn giao.

## Thứ tự làm

Phần quyết định ngày mở web là in và chụp, không phải code. Mỗi bước code là một nhánh và một PR, dung tự gộp.

| Bước | Nội dung | Ai làm | Chờ |
| --- | --- | --- | --- |
| 0 | Nối thư mục máy với repo, đưa kế hoạch vào `docs/ke-hoach.md` làm bản duy nhất | Claude | dung duyệt |
| 1 | Khung web: nhận diện, sáng tối, hai ngôn ngữ, dữ liệu mẫu, chặn Google | Claude | 0 |
| 2 | Thanh tên và màu, trang chủ. Đầu trang dựng cả bản sáng và bản cũ để dung so | Claude | 1 |
| 3 | Trang món, lời nhắn, link xem lại, màu nhựa | Claude | 2 |
| 4 | Đặt nhóm | Claude | 3 |
| 5 | Làm riêng, cách đặt, chính sách, soát SEO và tốc độ | Claude | 3 |
| 6 | Thử căn nhà nhỏ từ đầu tới cuối: vẽ tệp in, in, chụp, lên web | Claude vẽ, dung in và chụp | Câu 4 |
| 7 | In và chụp 4 món, 5 màu, một đơn nhóm mẫu. Thay hết dữ liệu mẫu | dung in và chụp, Claude lên web | 6 |
| 8 | Tên miền, link liên hệ, mở cho Google | dung mua, Claude cấu hình | Câu 1, 7, 8 |

Bước 6 chạy song song với code, nên làm sớm: nó cho biết một món tốn bao nhiêu giờ, từ đó mới tính được giá và số ngày làm. Nếu chụp không kịp cuối tháng 3 thì lùi ngày mở, không mở bằng ảnh mượn.

## Rủi ro và việc còn thiếu

| Rủi ro | Cách xử lý |
| --- | --- |
| “Riêng” khó lên Google, dễ đọc thành “riềng”, đã có nhãn hiệu cho đồ ăn uống | Luôn ghi kèm ngành hàng. Nhờ đơn vị sở hữu trí tuệ tra trước khi in bao bì |
| Đồ cho trẻ em phải hợp quy | Bỏ nhóm “Phòng bé” và mọi lời mời cho trẻ. Đơn móc khóa cho lớp học phổ thông chờ trả lời bằng văn bản của cơ quan tiêu chuẩn |
| Danh sách tên của nhóm là dữ liệu cá nhân | Chỉ nằm trên máy khách và khung chat. Đọc kỹ Luật Bảo vệ dữ liệu cá nhân trước khi viết chính sách |
| Hàng theo số đo dễ sai, tốn giờ | Báo phí dựng trước, ghi sai số và số lần sửa, nói rõ món không nhận |
| Dấu tiếng Việt rời khỏi thân chữ dễ rụng khi in | In thử ít nhất ba tên nhiều dấu. Chưa thử thì không hứa |
| Nút “Nhắn shop” có thể bị xem là đặt hàng trực tuyến | Dùng chung câu trả lời của Bộ Công Thương khi Khắc hỏi xong |

**Chưa làm được, làm tiếp sau khi dung trả lời:**

- **Tên miền:** chưa xác nhận được `inrieng`, `rieng3d`, `riengstudio` còn trống hay không, vì công cụ tra không đọc được đuôi `.vn`. Tra khi dung chốt câu 1.
- **Từ khóa:** chưa có số cho móc khóa lớp, quà lưu niệm lớp, chữ in 3D, chi tiết thay thế, đặt làm mô hình, vì tài khoản tra đã hết lượt trong ngày.
- **Đối thủ:** chưa kiểm lại đã có web Việt nào cho dán danh sách tên cả nhóm hay chưa, nên chưa dám ghi đây là điểm khác biệt.

## Trang quản trị

dung duyệt ngày 01/01/2027: làm phần nội dung trước, sổ đơn để sau khi có vài đơn thật. Mục đích là dung tự điền giá, ảnh, link liên hệ mà không phải sửa code. Mỗi phần một PR.

| Phần | Nội dung | Chờ |
| --- | --- | --- |
| 1 | Nốt phần khách thấy: tổng tiền theo mốc số lượng, link liên hệ và người bán chuyển thành dữ liệu | Không |
| 2 | Khung quản trị: địa chỉ riêng, chỉ email của dung đăng nhập được, lưu nháp rồi bấm “Đưa lên web” | dung bật Zero Trust và R2 trên Cloudflare |
| 3 | Cài đặt shop: điều khoản, giá theo số lượng, màu nhựa còn hàng. Liên hệ và người bán đã làm ở phần 2 | 2 |
| 4 | Món: giá, kích thước, số ngày, chữ Việt và Anh, ẩn hiện, ảnh chụp thật theo từng màu. Thêm món mới vẫn làm trong repo | 3 |
| Để sau | Sổ đơn: đơn, tiền cọc, trạng thái | Vài đơn thật |

- Trang khách vẫn dựng sẵn như bây giờ, nên tốc độ và SEO không đổi. Dữ liệu lưu từ trang quản trị đi qua đúng bộ kiểm đang dùng, sai thì không đưa lên được.
- Trang quản trị không cần tên miền, không lên Google, dùng được trên điện thoại.
- Thông tin khách và đơn hàng không bao giờ vào repo này.
- Lý do chọn công nghệ ghi ở [ADR-005](adr/005-trang-quan-tri.md), cách cài và dùng ở [docs/quan-tri.md](quan-tri.md).
- Có hai Worker: `rieng-3d` là web khách, `rieng-3d-quan-tri` là trang quản trị.

## Chưa làm ở bản đầu

Giỏ hàng, thanh toán, đánh giá, khách tự tải tệp lên web, chữ xoay 3D, trang Tết.

## Nhật ký

- **29/12/2026:** dung duyệt kế hoạch và 8 đề xuất. Kế hoạch này là bản duy nhất, sửa thẳng vào đây.
- **30/12/2026, bước 1:** dựng khung web. Khác với kế hoạch một chỗ: ảnh tạm mới có màu cam cho căn nhà, các món khác giữ màu gốc của ảnh, bản nhuộm đủ 5 màu làm ở bước 2. Cỡ chữ nhỏ nhất in được là số tạm, chờ in thử.
- **30/12/2026, bước 2:** thanh tên và màu, trang chủ thật, ảnh tạm đủ 5 màu cho cả 4 món và dãy nhà. Đầu trang dùng bản nền sáng, bản nền tối của web mẫu chỉ để so, không đưa vào repo. Trang chủ dài 7,4 màn hình điện thoại. Phần “Mỗi người một tên” đã dán được danh sách, bỏ số thứ tự, báo tên trùng và tên quá dài, chọn một màu chung. Màu từng người và trang `/dat-nhom` vẫn ở bước 4.
- **30/12/2026, bước 3:** trang `/mau-nhua`, trang món có đường sang trang đó, lời nhắn ghi rõ chưa gồm phí giao và món nào giá đổi theo chữ. Link xem lại có tên quá dài thì báo và chưa cho gửi. Nhật ký trên Cloudflare bỏ phần sau dấu `?` nên không giữ tên khách. Dán bảng Excel có dòng tiêu đề thì tự bỏ tiêu đề và số thứ tự. Phần vân lớp in mới có chữ, chờ ảnh chụp cận món thật. Tên đứng đang giới hạn dài 20 cm và chữ hoa cao từ 2 cm, nên “Đặng Quỳnh” bị báo dài quá 9%, xem lại hai số này khi in thử.
- **30/12/2026, bước 4:** trang `/dat-nhom` cho móc khóa tên, căn nhà nhỏ, chữ cái đầu. Dán tối đa 200 tên, cả nhóm một màu hoặc mỗi người một màu, sửa tên sai ngay tại dòng, còn tên chưa in được thì chưa cho gửi. Lời nhắn có đủ từng dòng, số cái theo màu, tổng theo giá lẻ và mã đối chiếu. Giá cho cả nhóm để shop tự báo, web không tự nghĩ ra mức giảm. Danh sách chỉ nằm trong thẻ đang mở, đóng thẻ là mất, không lên máy chủ và không vào link. Trang chủ giữ phần dán thử rồi dẫn sang đây. Lời nhắn dài thì mở kênh chat rồi khách dán, vì link chat không chứa nổi. Bỏ các câu mời đặt cho cả lớp, chờ trả lời của cơ quan tiêu chuẩn.
- **30/12/2026, bước 5:** trang làm riêng hỏi ba kích thước, nơi để, có đỡ đồ không, ngày, tầm giá. Món gần chỗ nóng hoặc đỡ đồ nặng thì nói thẳng là không nhận và chưa cho gửi. Trang ghi phí dựng hình, số lần sửa, sai số, cách đo. `/cach-dat` có thêm phần “Một cái cũng làm”. Lịch làm hàng theo ngày cụ thể như web mẫu thì chưa làm, chờ có số giờ in thật ở bước 6. Chính sách dữ liệu viết lại theo Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15, thêm điều khoản cho món theo số đo. **Số tạm, dung chốt trước khi mở bán:** sai số 0,5 mm, cạnh dài nhất 25 cm, phí dựng hình không hoàn khi đã dựng xong, xóa ảnh và danh sách tên sau hạn báo lỗi. Còn thiếu tên và địa chỉ người bán, bổ sung ở bước 8.
- **30/12/2026, đo tốc độ** trên bản chạy ở máy, giả lập điện thoại 390 px, mạng 1,6 Mbps, CPU chậm 4 lần: LCP từ 0,6 tới 1,8 giây, CLS dưới 0,06, gõ chữ phản hồi dưới 50 ms, ảnh trang chủ 138 KB. Trang chủ trước đó nhảy 0,137 vì phông tới trễ, đã chữa bằng phông dự phòng kéo rộng. Đo lại trên Cloudflare khi đã nối.
- **30/12/2026, làm lại giao diện:** dung thấy web khác bộ nhận diện và có đầu trang giống Khắc. Lý do: bước 1 chép khung web Khắc rồi chỉ thay logo, màu, chữ. Đã dựng lại theo bộ nhận diện: đầu trang bỏ dải thông báo, menu ở giữa có vạch màu của khách, trong suốt trên ảnh ở trang chủ; ảnh dãy nhà thật tràn màn hình thay cho ảnh ghép; thanh tên nền than; kệ món ghép ô to nhỏ, bỏ bo góc; tên khách trên một mảng màu lớn; phần “Một cái cũng làm”, dải năm màu nhựa, phần vân lớp in; khối màu “Cần thứ chưa ai bán?”; chân trang có logo hết bề ngang. Nút đổi ngôn ngữ và sáng tối chuyển xuống chân trang và thực đơn. Khác bộ nhận diện ở ba chỗ, theo điều đã chốt: ảnh làm sáng thay cho nền đen, không có chữ 3D dựng máy, 4 món và 5 màu thay cho 13 món và 9 màu. Phần lịch theo ngày chờ số giờ in thật.
- **30/12/2026, nối Cloudflare:** lần build đầu của `main` dừng vì chưa điền `SITE_URL`. Đã sửa: `main` chưa điền biến nào thì vẫn build, ra bản xem thử chặn Google và ghi lời nhắc trong nhật ký build. Mới điền một biến thì vẫn dừng. Trước khi mở web thật phải đặt `SITE_URL` và `DEPLOY_ENV`.
- **01/01/2027, chuẩn bị mở nhận đơn nhóm:** ảnh món Tên đứng và Móc khóa tên trước đây không đúng dáng món, nay thay bằng hình phẳng vẽ đúng dáng, đủ 5 màu, có nhãn “Hình vẽ”. Có ảnh chụp thật thì thay tệp và đổi `loai`. Trang đặt nhóm có bảng giá theo 10, 30, 50, 100 cái, số ghi ở `src/content/gia-nhom.json`, đang để trống chờ dung; tổng trong lời nhắn vẫn tính theo giá lẻ cho tới lúc đó. Tên, địa chỉ, mã số thuế người bán điền ở `src/shared/config/nguoi-ban.ts`, hiện ở chân trang và trang liên hệ. Đổi màu thì màu mới lan từ căn nhà trong 0,4 giây, chạy bằng CSS, khách bật giảm chuyển động thì đổi ngay. Chưa thêm món mới trước khi 4 món đầu có ảnh thật. Đo trên bản chạy ở máy, giả lập điện thoại, CPU chậm 4 lần: dán 50 tên phản hồi 0,12 giây, đổi màu khi đang có 50 tên 0,14 giây; thời gian máy bận (TBT, Lighthouse, giữa của 3 lần) trang chủ 75 ms, trang đặt nhóm 66 ms.
- **01/01/2027, bắt đầu trang quản trị, phần 1:** dung duyệt làm trang quản trị, xem mục “Trang quản trị”. Tổng tiền ở trang đặt nhóm, trang món, danh sách đã lưu và trong lời nhắn giờ tính theo mốc giá khách đã đủ số cái, chưa điền giá thì vẫn theo giá lẻ. Mốc nào chưa có giá thì giữ giá của mốc dưới. Link liên hệ và người bán chuyển sang `src/content/cua-hang.json`, ghi sai kênh, sai kiểu mã số thuế thì build dừng. Có ít nhất một link thì web chỉ hiện các kênh có link.
- **02/01/2027, trang quản trị, phần 2:** dựng trang quản trị thành một Worker riêng, khóa bằng Cloudflare Access và danh sách email. Lưu thì giữ nháp ở D1. Bấm “Đưa lên web” thì kiểm lại toàn bộ nội dung hai ngôn ngữ, lưu thành một bản có số trên R2 rồi gọi Cloudflare dựng lại web khách. Trang tự báo khi khách đã thấy bản mới, đọc số bản ở `/phien-ban.json` chứ không đoán. Làm trước một mục của phần 3 là link liên hệ và người bán, để thử được cả chuỗi; ô Zalo gõ số điện thoại là tự ra link. Kèm một sửa nhỏ của phần 1: danh sách đã lưu có nhiều dòng cùng món thì cộng dồn số cái rồi mới lấy giá theo mốc. Đã chạy thử trên máy, chưa chạy trên Cloudflare vì còn chờ dung bật Zero Trust và R2. Sau lần đưa lên đầu tiên thành công thì đổi `BAT_BUOC` trong `scripts/lay-noi-dung.ts` thành `true`.
- **02/01/2027, trang quản trị, phần 3:** thêm ba mục sửa được là màu nhựa còn hàng, giá theo số lượng, điều khoản. Màu hết thì biến mất khỏi mọi chỗ chọn trên web khách; màu của shop hết thì màu còn hàng kế tiếp thế chỗ; link khách đã gửi và món đã lưu vẫn hiện đúng màu cũ kèm câu báo tạm hết. Câu chữ trên web thôi ghi cứng “5 màu”. Ô giá nhận cả `45.000` lẫn `45k`, dưới ô tính thử tiền cả đợt và phần giảm so với giá lẻ để thấy ngay khi gõ nhầm số 0. Con số trong điều khoản có khoảng cho phép, ví dụ cọc từ 1 tới 100%; muốn bỏ hẳn cọc thì phải sửa cả câu chữ. Đã chạy thử trọn chuỗi trên máy với kho R2 giả: đổi giá, điều khoản, tắt hai màu, build lại thì web khách đổi theo ở cả hai ngôn ngữ. Chưa chạy trên Cloudflare vì còn chờ dung cài theo `docs/quan-tri.md`.
- **02/01/2027, trang quản trị, phần 4:** thêm mục Món và ảnh. Mỗi món sửa được giá, kích thước, loại nhựa, số ngày, chữ hai ngôn ngữ, câu hiện trên Google, đang nhận đặt hay ẩn, và ảnh chụp thật theo từng màu. Món chưa gạt “đã in thử” thì màu nào có ảnh chụp dùng ảnh chụp, màu chưa có vẫn là ảnh minh họa. Gạt rồi thì bỏ hết ảnh minh họa, màu chưa chụp mượn ảnh màu gần nhất và ghi rõ là ảnh màu nào. Ảnh gốc ở R2, lúc build mới tải về và cắt cỡ, không vào repo công khai. Món ẩn thì trang vẫn mở được và ghi đang tạm ngưng. Kèm hai sửa nhỏ: màu tạm hết thì món chỉ còn một màu cũng báo; bản thử chặn Google thì sitemap để trống, trước đó vẫn liệt kê trang. Đã chạy thử trọn chuỗi trên máy với kho R2 giả: tải 4 ảnh, gạt đã in thử, ẩn một món, build lại thì web khách đổi theo ở cả hai ngôn ngữ. Chưa chạy trên Cloudflare vì còn chờ dung cài theo `docs/quan-tri.md`. Tới đây là hết phần trang quản trị đã duyệt, sổ đơn làm khi có vài đơn thật.
