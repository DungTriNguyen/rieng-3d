import type { Rong } from "./chu-giao-dien";

/**
 * Chữ của các trang chỉ máy chủ vẽ, bản tiếng Việt. Bản tiếng Anh ở chu-trang.en.ts. Tách khỏi chu-giao-dien.ts để điện thoại không phải tải kèm.
 * Con số cam kết lấy từ dieu-khoan.json, truyền vào qua tham số.
 */
export const chuTrangVi = {
  trangChu: {
    moTa: "Đồ in 3D theo yêu cầu cho từng người: tên đứng, móc khóa tên, chữ cái, căn nhà nhỏ. Gõ tên, chọn màu nhựa, xem hình rồi mới in, đặt từ một món.",
    dayNha: "Cả dãy giống nhau.",
    canNayTruoc: "Căn này của ",
    ban: "bạn",
    nhaCua: "Nhà của ",
    anhDay: "Các dãy nhà nhỏ in 3D màu xám trên nền sáng, riêng một căn màu {mau}",
    anhTay: "Bàn tay nâng một căn nhà nhỏ in 3D màu {mau}",
    anhMot: "Một căn nhà nhỏ màu {mau} đứng trước những căn màu xám",
    anhGan: "Nhìn gần một căn nhà in 3D màu {mau}, thấy rõ vân lớp trên tường và mái",
    ta: "Đồ in 3D theo yêu cầu, làm từng món một. Gõ tên, chọn màu ở thanh dưới, món nhận về cũng vậy.",
    keDe: "Cả kệ, một màu của bạn",
    keTa: "Đổi màu ở thanh dưới, các món đổi theo.",
    xemCa: (n: number) => `Xem cả ${n} món`,
    nhomDe: "Mỗi người một tên",
    nhomTa: "Móc khóa cho đội, cho quán, cho nhóm bạn. Dán danh sách vào là thấy đủ từng cái.",
    chuDe: "Tên bạn, in thành khối",
    chuTa:
      "Chữ và đế liền một khối, dấu nối vào thân chữ cho khỏi gãy. Shop vẽ riêng từng tên, gửi hình cho bạn soát rồi mới in.",
    chuNut: "Dựng tên này",
    mauDe: (n: number) => (n > 1 ? `Chọn một trong ${n} màu nhựa` : "Đang có một màu nhựa"),
    mauTa: "Mỗi món in một màu. Bấm một màu để xem cả web theo màu đó. Màu trên màn hình chênh nhẹ so với nhựa thật.",
    mauNut: "Xem từng loại nhựa",
    mauAnh: "Cuộn nhựa màu {mau} gắn trên máy in 3D",
    motDe: "Một cái cũng làm",
    mot: "Đúc khuôn phải làm vài trăm cái mới bõ tiền khuôn. In 3D không cần khuôn, nên shop nhận từ một cái.",
    motY: [
      ["Bạn duyệt hình", "Shop gửi hình món của bạn, bạn soát từng dấu rồi máy mới chạy."],
      ["Shop sai thì shop chịu", "Sai chữ, sai màu so với hình đã duyệt thì shop làm lại hoặc hoàn tiền."],
      ["Có nhóm cũng làm", "Mười người là mười cái khác tên, không cần cùng một mẫu."],
    ],
    ganDe: "Nhìn gần, bạn sẽ thấy vân",
    ganTa:
      "Máy đắp nhựa từng lớp mỏng chồng lên nhau, nên mặt bên có vân mảnh như thớ gỗ. Đó là dấu của đồ in 3D, không phải vết xước.",
    riengDe: "Cần thứ chưa ai bán?",
    riengTa:
      "Khay chia vừa ngăn kéo, giá kê, nắp thay cái đã mất. Gửi ảnh hoặc số đo, shop báo phí dựng hình trước, bạn đồng ý rồi mới làm.",
    riengNut: "Kể món bạn cần",
    hoiDap: "Hỏi trước khi đặt",
  },
  tatCaMon: {
    tieuDe: "Các món in 3D làm theo tên",
    moTa: "Tên đứng, móc khóa tên, chữ cái để bàn, căn nhà nhỏ in 3D. Mỗi món có giá, cỡ, số ngày làm, màu nhựa và ô gõ tên để xem kiểu chữ.",
  },
  xem: {
    moTa: (ten: string) =>
      `Bản xem thử ${ten.toLowerCase()} với tên, kiểu chữ và màu đã chọn. Mở link là thấy đúng bản này, có mã đối chiếu để nhắn shop.`,
  },
  cachDat: {
    tieuDe: "Cách đặt một món",
    moDau:
      "Bạn cho shop biết ba điều: món nào, chữ gì, cần trước ngày nào. Máy chỉ chạy sau khi bạn đã xem hình và đồng ý.",
    buocDe: "Các bước",
    buoc: (coc: number, sua: number, giao: string) => [
      {
        de: "Chọn món, gõ chữ",
        ta: "Mở món ra, gõ tên, chọn màu. Khung xem thử đổi theo ngay, chữ dài quá thì web báo.",
      },
      {
        de: "Gửi lời nhắn cho shop",
        ta: "Web soạn sẵn lời nhắn có đủ lựa chọn và mã đối chiếu. Bạn gửi qua kênh chat quen dùng.",
      },
      {
        de: "Soát hình duyệt",
        ta: `Shop gửi hình, giá và ngày giao. Bạn soát từng dấu. Sửa ${sua} lần không tính thêm tiền.`,
      },
      { de: "Đặt cọc", ta: `Món có tên riêng thì cọc ${coc}%. Nhận cọc xong máy mới chạy.` },
      {
        de: "Xem ảnh món thật",
        ta: "Làm xong shop chụp món của bạn gửi xem trước, có gì chưa ổn thì nói ngay lúc này.",
      },
      { de: "Nhận hàng", ta: `Shop gửi đi, thường ${giao} là tới. Phí giao đã báo từ lúc chốt đơn.` },
    ],
    ngayDe: "Món nào làm bao lâu",
    ngayTa: (giao: string) => `Tính từ lúc bạn duyệt hình. Cộng thêm ${giao} giao hàng.`,
    ngayCot: ["Món", "Làm trong", "Giá"],
    hanDe: "Hạn đặt theo dịp",
    hanTa:
      "Sát lễ thì máy kín và bên giao hàng quá tải, nên shop ngừng nhận trước vài ngày. Quà không theo dịp thì đặt lúc nào cũng được.",
    motDe: "Một cái cũng làm",
    mot: "Đúc khuôn phải làm vài trăm cái mới bõ tiền khuôn. In 3D không cần khuôn, nên shop nhận từ một cái.",
    motLink: { mon: "Một món có tên bạn", nhom: "Cả nhóm, mỗi người một tên", rieng: "Món theo số đo của bạn" },
    guiDe: "Nhắn gì để shop trả lời được ngay",
    gui: [
      "Tên món hoặc link xem thử trên web.",
      "Chữ cần in, gõ đủ dấu, đúng chữ hoa chữ thường.",
      "Số lượng. Nhiều tên thì mỗi dòng một tên.",
      "Ngày cần có, và tỉnh thành nơi nhận.",
    ],
    themDe: "Đọc trước khi cọc",
    nut: "Xem các món",
  },
  hoiDap: {
    tieuDe: "Hỏi đáp",
    moDau: "Những câu khách hay hỏi trước khi đặt. Chưa thấy câu của bạn thì nhắn shop.",
    nhom: {
      "dat-hang": "Đặt hàng",
      "chu-khac": "Chữ và hình",
      nhua: "Nhựa và cách giữ",
      "giao-doi": "Giao hàng, đổi trả",
    },
    xemThem: "Xem đủ các câu hỏi",
    xemNhua: "Xem màu và loại nhựa",
  },
  mauNhua: {
    tieuDe: "Nhựa PLA, PETG và các màu để chọn",
    moDau:
      "Mỗi món in bằng một màu nhựa, màu nằm trong nhựa chứ không sơn lên. Chọn màu ở đây thì cả web đổi theo, mở món nào cũng thấy màu đó.",
    mauDe: (n: number) => `${n} màu nhựa`,
    mauTa: "Ảnh minh họa, màu nhuộm trên máy để xem thử. Nhựa thật chênh nhẹ, trắng và đen dễ lệch nhất.",
    mauTaThat: "Ảnh chụp món shop đã in. Lên màn hình màu vẫn chênh nhẹ so với nhựa thật, trắng và đen dễ lệch nhất.",
    loaiDe: "PLA hay PETG",
    loai: [
      "PLA là nhựa cứng, làm từ tinh bột thực vật, giữ nét chữ rõ. Đồ để bàn, để kệ hợp với nhựa này.",
      "PETG cùng họ với nhựa làm chai nước. Dẻo hơn, chịu nóng và chịu va tốt hơn PLA nên hợp với món bỏ túi hoặc để ngoài hiên.",
    ],
    cot: ["Loại", "Hợp với", "Bắt đầu mềm", "Lưu ý"],
    bang: [
      ["PLA", "Đồ để bàn, đồ trên kệ", "khoảng 60°C", "Để trong nhà, tránh xe hơi đóng kín giữa trưa"],
      ["PETG", "Móc khóa, đồ ngoài hiên", "khoảng 80°C", "Dẻo hơn PLA, mặt hơi bóng"],
    ],
    monDe: "Món nào dùng nhựa nào",
    khac: "Món cần để chỗ khác thì nhắn shop đổi loại nhựa.",
    vanDe: "Vân lớp in",
    van: [
      "Máy đắp nhựa từng lớp mỏng chồng lên nhau, nên nhìn gần có vân mảnh. Đó là dấu của đồ in 3D, không phải vết xước.",
      "Món in đứng như căn nhà nhỏ thì vân chạy ngang thân. Món in nằm như móc khóa thì mặt chữ phẳng, vân nằm ở cạnh.",
      "Lớp mỏng hơn thì mịn hơn nhưng in lâu hơn. Bạn cần mặt mịn thì nói trước, shop báo thêm ngày và giá.",
    ],
    hoiDe: "Hỏi về nhựa",
  },
  datNhom: {
    tieuDe: "Móc khóa theo yêu cầu cho cả nhóm",
    moDau:
      "Mỗi người một tên, đủ dấu, cho đội bóng, cho quán, cho công ty. Dán danh sách từ Excel hay Zalo, xem từng cái rồi nhắn shop một lần.",
    giaDe: "Giá và số ngày",
    giaTa: "Giá tính cho một cái. Ngày xong của cả đợt thì shop báo theo danh sách bạn gửi.",
    giaCho: "Giá từ 10 cái shop chưa chốt. Bạn cứ gửi danh sách, shop báo giá cho cả đợt.",
    cot: { mon: "Món", le: "Giá lẻ", ngay: "Làm một cái" },
    tuMoc: (so: number) => `Từ ${so} cái`,
    chuaGia: "chưa có giá",
    buocDe: "Từ danh sách tới tay cả nhóm",
    buoc: (coc: number, sua: number) => [
      "Dán tên, chọn màu, gửi lời nhắn cho shop.",
      `Shop báo giá, ngày xong và gửi hình duyệt của cả danh sách. Bạn soát từng tên, sửa ${sua} lần không tính thêm tiền.`,
      `Bạn cọc ${coc}%, máy bắt đầu chạy.`,
      "Shop chụp cả đợt gửi bạn xem trước khi giao.",
    ],
    soatDe: "Soát danh sách trước khi gửi",
    soat: [
      "Tên gọi ngắn thì chữ to và rõ hơn họ tên đầy đủ.",
      "Gõ đủ dấu, đúng chữ hoa chữ thường. Shop in đúng như bạn gửi.",
      "Hai bạn trùng tên thì thêm chữ cái họ, ví dụ An T. và An N.",
      "Móc khóa có chi tiết nhỏ, không dành cho trẻ nhỏ.",
    ],
    rieng: "Danh sách tên của nhóm",
    riengTa:
      "Tên chỉ nằm trong thẻ trình duyệt bạn đang mở, web không gửi lên máy chủ và không đưa vào link. Shop chỉ nhận được khi bạn tự gửi trong khung chat.",
    hoiDe: "Cần hình khác tên?",
    hoiTa: "Logo của đội, hình riêng của quán thì kể cho shop ở trang làm riêng.",
    hoiNut: "Làm móc khóa theo hình riêng",
  },
  lienHe: {
    tieuDe: "Nhắn shop",
    moDau: "Shop nhận đơn và trả lời qua khung chat, để hình duyệt, giá và ngày giao đều còn lưu lại cho cả hai bên.",
    kenhDe: "Chọn kênh bạn quen dùng",
    kenhTa: "Bấm vào thì web mở sẵn ô soạn tin. Bạn viết xong rồi gửi.",
    viecDe: "Bạn cần việc gì",
    viec: { hoi: "Hỏi về một món", rieng: "Làm riêng", nhieu: "Đặt cho cả nhóm", loi: "Báo món bị lỗi" },
  },
  lamRieng: {
    tieuDe: "In 3D theo yêu cầu",
    moDau:
      "Món bạn cần chưa có trên web thì gửi shop ảnh, hình phác tay hoặc số đo. Shop nhận món đơn giản như khay chia ngăn, giá kê, nắp thay thế. Phí dựng hình báo trước, bạn đồng ý rồi mới làm.",
    formDe: "Kể cho shop nghe",
    nhanDe: "Bạn gửi được gì",
    nhan: [
      {
        de: "Ảnh chụp",
        ta: "Chụp ngang tầm món, thêm một tấm từ trên xuống. Để cạnh cây thước hoặc điện thoại cho shop đoán cỡ.",
      },
      { de: "Hình phác tay", ta: "Vẽ bút bi trên giấy cũng được, ghi số đo ngay cạnh từng nét." },
      {
        de: "Tệp 3D",
        ta: "STL, 3MF hoặc STEP. Tệp tải trên mạng thì gửi kèm link gốc để shop xem giấy phép có cho in bán không.",
      },
      { de: "Logo của bạn", ta: "Tệp SVG hoặc PDF thì nét nhất. Ảnh PNG nền trong cũng làm được." },
    ],
    giaDe: "Giá tính ra sao",
    gia: [
      "Tùy công dựng hình, cỡ món, lượng nhựa và số giờ máy chạy. Đặt nhiều cái giống nhau thì công dựng hình chỉ tính một lần.",
      "Shop báo giá trước khi bắt tay làm. Bạn thấy không hợp thì thôi.",
    ],
    soDe: "Phí dựng hình, sửa hình và sai số",
    so: (coc: number, sua: number, saiSo: string, canh: string) => [
      { de: "Phí dựng hình", ta: "Shop xem ảnh và số đo rồi báo phí. Bạn đồng ý thì shop mới dựng." },
      { de: "Sửa hình", ta: `${sua} lần không tính thêm tiền. Đổi hẳn sang món khác thì tính là dựng lại.` },
      { de: "Sai số", ta: `Món in lệch tối đa ${saiSo} mm so với hình bạn duyệt. Cần khít hơn thì nói trước.` },
      { de: "Cỡ in liền", ta: `Mỗi cạnh tới ${canh} cm. Dài hơn thì in nhiều mảnh rồi ghép.` },
      { de: "Đặt cọc", ta: `${coc}% sau khi duyệt hình. Nhận cọc xong máy mới chạy.` },
    ],
    doDe: "Đo cho khỏi sai",
    do: [
      "Đo bằng thước cứng hoặc thước kẹp, ghi tới từng mm. Thước dây dễ lệch vài mm.",
      "Món lắp vào đồ có sẵn thì đo chỗ trống, đừng đo món cũ đã mòn hay cong.",
      "Chụp ảnh có cây thước đặt sát món, máy ảnh nhìn thẳng, không nghiêng.",
      "Số đo do bạn gửi. Đo hai lần rồi hãy gửi.",
    ],
    khongDe: "Shop không nhận",
    khong: [
      "Nhân vật, logo, mẫu của người khác khi bạn chưa có quyền dùng.",
      "Vũ khí, bộ phận vũ khí và đồ dễ gây thương tích.",
      "Đồ đựng thức ăn, đồ chơi và đồ dùng cho trẻ em.",
      "Đồ chịu lực lớn hoặc chịu nóng, như phụ tùng xe, đế nồi.",
      "Đèn, ổ cắm và món có dây điện.",
    ],
    sanDe: "Có thể món đã có sẵn",
  },
  chinhSach: {
    nhap: "Bản nháp. Shop còn chỉnh điều khoản này trước khi mở bán.",
    khac: "Chính sách khác",
  },
  ngay: {
    capNhat: (ngay: string) => `Cập nhật ${ngay}`,
  },
  nguonMau: {
    tieuDe: "Nguồn mẫu và ảnh",
    moDau:
      "Các món trên web do shop tự vẽ, hình có ghi “Hình vẽ” cũng của shop. Ảnh chụp đang dùng là ảnh minh họa của người khác. Shop sẽ thay dần bằng ảnh món thật.",
    mauDe: "Mẫu in theo giấy phép",
    mauTa: "Bấm tên mẫu để tới trang gốc của tác giả.",
    doiDe: "Shop đổi gì trên mẫu",
    doi: [
      "Thêm phần chữ theo tên bạn đặt.",
      "Phóng to, thu nhỏ hoặc đổi màu theo món bạn đặt.",
      "Mẫu gốc ghi CC BY-SA thì tệp shop chỉnh cũng theo đúng giấy phép đó.",
      "Không tác giả nào ở đây bảo trợ hay liên kết với shop.",
    ],
    anhDe: "Ảnh",
    anhTa: "Ảnh lấy từ Unsplash, theo Giấy phép Unsplash. Bấm vào để mở ảnh gốc.",
    chuaRo: "chưa tra được tên người chụp",
    tacGiaDe: "Bạn là người chụp?",
    tacGiaTa: "Bạn muốn sửa cách ghi tên hoặc muốn shop thôi dùng ảnh thì nhắn shop, shop sẽ sửa.",
  },
  danhSach: {
    moTa: "Các món bạn đã lưu trên máy này, kèm chữ, màu và số lượng. Gửi shop một lần cho cả danh sách, không cần tài khoản.",
    ta: "Lưu trên máy này, không cần tài khoản. Gửi shop một lần cho cả danh sách.",
  },
} as const;

export type ChuTrang = Rong<typeof chuTrangVi>;
