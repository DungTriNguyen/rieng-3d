import { z } from "zod";
import { dinhDangTien } from "./gia";
import { loiGiaNhom, type GiaNhom } from "./gia-nhom";
import {
  chuMonSchema,
  KIEU_KHAC,
  ngaySchema,
  slugSchema,
  TRANG_THAI_MON,
  type AnhMon,
  type Mon,
  type MotAnh,
} from "./mon";
import { laChuViet, type NgonNgu } from "./ngon-ngu";

/**
 * Những gì chủ shop sửa được ở từng món từ trang quản trị (ADR-005), nằm ở content/mon-sua.json.
 * Món nào có ở đây thì lấy trọn các phần này, món khác lấy trong mon.json.
 */

const GHI_GIA = "Ghi đủ số đồng, ví dụ 45.000";
const GHI_NGAY = "Ghi số ngày từ 1 đến 60";
const ngay = z.number(GHI_NGAY).int(GHI_NGAY).min(1, GHI_NGAY).max(60, GHI_NGAY);
const ANH_MOI_MAU = 6;

const motMonSuaSchema = z
  .object({
    trangThai: z.enum(TRANG_THAI_MON),
    gia: z.number(GHI_GIA).int(GHI_GIA).min(1000, GHI_GIA),
    /** Tiền cộng thêm của từng kiểu chữ. */
    cong: z.partialRecord(z.enum(KIEU_KHAC), z.number(GHI_GIA).int(GHI_GIA).min(0, GHI_GIA)),
    soNgay: z
      .tuple([ngay, ngay])
      .refine(([it, nhieu]) => it <= nhieu, { path: [1], message: "Không được ít hơn số ngày nhanh nhất" }),
    vi: chuMonSchema,
    en: chuMonSchema,
    /** Mã ảnh thật của từng màu nhựa, ảnh đầu là ảnh chính. Mã tính từ nội dung ảnh, tệp gốc ở R2. */
    anh: z.record(
      slugSchema,
      z.array(z.string().regex(/^[0-9a-f]{16}$/)).max(ANH_MOI_MAU, `Mỗi màu tối đa ${ANH_MOI_MAU} ảnh`),
    ),
    /** true: món đã in thử, bỏ hết ảnh minh họa và cho lên Google. */
    that: z.boolean(),
    ngayInThu: ngaySchema.nullable(),
    capNhat: ngaySchema,
  })
  .superRefine((m, ctx) => {
    const loi = (path: (string | number)[], message: string) => ctx.addIssue({ code: "custom", path, message });
    for (const k of ["moTa", "luuY"] as const)
      if (m.vi[k].length !== m.en[k].length)
        loi(["en", k], `Tiếng Việt có ${m.vi[k].length} đoạn, tiếng Anh có ${m.en[k].length}. Hai bên phải bằng nhau`);
    const chuViet = new Set(moiChu(m.vi).map(([, chu]) => chu));
    for (const [o, chu] of moiChu(m.en))
      if (laChuViet(chu) && chuViet.has(chu)) loi(["en", ...o], "Còn là tiếng Việt, viết lại bằng tiếng Anh");
    if (!m.that) return;
    if (!m.ngayInThu) loi(["ngayInThu"], "Chọn ngày đã in thử món này");
    if (!Object.values(m.anh).some((ds) => ds.length)) loi(["that"], "Cần ít nhất một ảnh chụp món thật ở phần Ảnh");
  });

/** Mọi đoạn chữ trong một khối, kèm đường dẫn tới ô đó. */
function moiChu(x: unknown, o: (string | number)[] = []): [(string | number)[], string][] {
  if (typeof x === "string") return [[o, x]];
  if (Array.isArray(x)) return x.flatMap((y: unknown, i) => moiChu(y, [...o, i]));
  return x && typeof x === "object" ? Object.entries(x).flatMap(([k, y]) => moiChu(y, [...o, k])) : [];
}

export const monSuaSchema = z.record(slugSchema, motMonSuaSchema);
export type MotMonSua = z.infer<typeof motMonSuaSchema>;
export type MonSua = z.infer<typeof monSuaSchema>;

/** Tên ảnh trên web khách. Có tên món và tên màu để công cụ tìm ảnh đọc được, mã nội dung ảnh do bước cắt ảnh thêm vào. */
const tepAnh = (slug: string, mau: string, so: number) => `${slug}-${mau}-${so + 1}`;

/** Mọi ảnh thật đang dùng, để lúc build biết phải tải gì về. */
export const dsAnhThat = (sua: MonSua): { tep: string; ma: string }[] =>
  Object.entries(sua).flatMap(([slug, m]) =>
    Object.entries(m.anh).flatMap(([mau, ds]) => ds.map((ma, so) => ({ tep: tepAnh(slug, mau, so), ma }))),
  );

const TA_ANH: Record<NgonNgu, (ten: string, so: number) => string> = {
  vi: (ten, so) => `${ten} in 3D màu {mau}, ảnh chụp món shop đã in${so ? `, góc ${so + 1}` : ""}`,
  en: (ten, so) => `${ten}, 3D printed in {mau}, photo of a piece we made${so ? `, view ${so + 1}` : ""}`,
};

/**
 * Xếp ảnh của từng màu thành các khung ảnh: khung đầu gồm ảnh chính của mọi màu, khung sau gồm ảnh thứ hai.
 * Món còn là mẫu thì màu chưa có ảnh thật vẫn dùng ảnh minh họa cũ ở khung đầu.
 */
function xepAnh(goc: Mon, sua: MotMonSua, nn: NgonNgu): AnhMon[] {
  const coAnh = goc.mau.filter((mau) => sua.anh[mau]?.length);
  if (!coAnh.length) return goc.anh;
  const cu = goc.anh[0]!;
  const soKhung = Math.max(...coAnh.map((mau) => sua.anh[mau]!.length));
  return Array.from({ length: soKhung }, (_, i): AnhMon => {
    const theoMau: Record<string, MotAnh> = {};
    for (const mau of goc.mau) {
      const ma = sua.anh[mau]?.[i];
      if (ma) theoMau[mau] = { tep: tepAnh(goc.slug, mau, i), ta: TA_ANH[nn](sua[nn].ten, i), loai: "that" };
      else if (i === 0 && !sua.that && cu.theoMau === true)
        theoMau[mau] = { tep: `${cu.tep}-${mau}`, ta: cu.ta, loai: cu.loai };
    }
    return { ...Object.values(theoMau).find((a) => a.loai === "that")!, theoMau };
  });
}

/** Chép phần chủ shop đã sửa đè lên món trong repo. */
export function ghepMonSua(goc: Mon, sua: MotMonSua | undefined, nn: NgonNgu): Mon {
  if (!sua) return goc;
  const { trangThai, gia, cong, soNgay, that, ngayInThu, capNhat } = sua;
  return {
    ...goc,
    ...sua[nn],
    trangThai,
    gia,
    soNgay,
    capNhat,
    kieu: goc.kieu.map((k) => ({ ...k, cong: cong[k.id] ?? k.cong })),
    anh: xepAnh(goc, sua, nn),
    ngayInThu: ngayInThu ?? undefined,
    // Ảnh của màu đã bỏ khỏi món thì không tính, lúc đó món quay về là mẫu.
    demo: !that || !goc.mau.some((mau) => sua.anh[mau]?.length),
  };
}

type MonTrongRepo = Pick<Mon, "slug" | "ten" | "gia" | "datNhom" | "trangThai">;

/** Luật phải nhìn sang món khác và giá nhóm mới biết đúng sai. mon: các món trong repo. */
export function loiMonSua(sua: MonSua, mon: readonly MonTrongRepo[], giaNhom: GiaNhom): { o: string; chu: string }[] {
  const moi = mon.map((m) => ({
    ...m,
    gia: sua[m.slug]?.gia ?? m.gia,
    trangThai: sua[m.slug]?.trangThai ?? m.trangThai,
  }));
  const nhom = moi.filter((m) => m.datNhom);
  const hetNhom = nhom.length > 0 && !nhom.some((m) => m.trangThai === "nhan-dat");
  return [
    ...nhom
      .filter((m) => hetNhom && sua[m.slug] && m.trangThai !== "nhan-dat")
      .map((m) => ({
        o: `${m.slug}.trangThai`,
        chu: `Trang Đặt nhóm cần ít nhất một món đang nhận đặt: ${nhom.map((x) => x.ten).join(", ")}`,
      })),
    ...loiGiaNhom(giaNhom, moi).map(({ o }) => {
      const [, slug, i] = o.split(".") as [string, string, string];
      const gia = giaNhom.gia[slug]![Number(i)]!;
      return {
        o: `${slug}.gia`,
        chu: `Giá đặt từ ${giaNhom.moc[Number(i)]} cái đang là ${dinhDangTien(gia, "vi")}, cao hơn giá lẻ này. Sửa mục Giá đặt nhóm trước`,
      };
    }),
  ];
}
