import { z } from "zod";
import type { BacGia } from "./gia";

/** Kiểu và luật dữ liệu của món, nhóm món. Dữ liệu sai thì build dừng. */

export const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Địa chỉ chỉ gồm chữ thường không dấu, số và dấu gạch nối");
export const ngaySchema = z.iso.date();

/** Cách làm chữ. dung-khoi: chữ chính là món đồ, không khắc lên món khác. */
export const KIEU_KHAC = ["chim", "noi", "dung-khoi"] as const;
export type KieuKhac = (typeof KIEU_KHAC)[number];

export const PHONG_KHAC = ["lon", "nho"] as const;
export type PhongKhac = (typeof PHONG_KHAC)[number];

/**
 * that: ảnh món shop đã in. xem-thu: hình dựng trên máy.
 * hinh-ve: hình phẳng shop vẽ đúng dáng món, dùng khi chưa có ảnh thật.
 * tac-gia: ảnh bản in của người vẽ mẫu, tên trong ảnh chỉ là ví dụ. tam: ảnh minh họa.
 * Hai loại sau là ảnh của người khác, chỉ dùng cho món demo.
 */
export const anhSchema = z.object({
  tep: z.string().min(1),
  /** {mau} trong lời tả được thay bằng tên màu của ảnh. */
  ta: z.string().min(12, "Lời tả ảnh quá ngắn"),
  /** Ảnh chụp đủ từng màu nhựa, tệp tên là <tep>-<mã màu>. Web hiện ảnh đúng màu khách chọn. */
  theoMau: z.boolean().optional(),
  loai: z.enum(["that", "xem-thu", "hinh-ve", "tac-gia", "tam"]),
  viTri: z.string().optional(),
});
export type AnhMon = z.infer<typeof anhSchema>;

export const seoSchema = z.object({
  tieuDe: z.string().min(10).max(70),
  moTa: z.string().min(60).max(170),
});

/** Chỉ ba giấy phép này cho in bán và cho sửa mẫu, nên mới khắc thêm tên được (ADR-003). */
export const GIAY_PHEP = ["CC0", "CC BY 4.0", "CC BY-SA 4.0"] as const;
export type GiayPhep = (typeof GIAY_PHEP)[number];

const nguonMauSchema = z.object({
  ten: z.string().min(2),
  tacGia: z.string().min(2),
  link: z.url({ protocol: /^https$/ }),
  giayPhep: z.enum(GIAY_PHEP),
});
/** goc: mẫu mà tác giả đã dựa vào, cũng phải ghi tên. */
const thietKeSchema = nguonMauSchema.extend({ goc: z.array(nguonMauSchema).default([]) });
export type ThietKe = z.infer<typeof thietKeSchema>;

/** Ảnh không phải ảnh món: ghi tên người chụp ở trang nguồn mẫu. */
export const nguonAnhSchema = z.object({
  anh: z.string().min(8),
  /** Để trống khi chưa tra ra tên, trang ghi công nói thẳng là chưa rõ. */
  nguoiChup: z.string().min(2).optional(),
  link: z.url({ protocol: /^https$/ }),
  doi: z.string().min(8).optional(),
});
export type NguonAnh = z.infer<typeof nguonAnhSchema>;

export const monSchema = z
  .object({
    slug: slugSchema,
    ma: z.string().regex(/^P6-\d{2,3}$/, "Mã món có dạng P6-01"),
    ten: z.string().min(2),
    cauTa: z.string().min(20),
    moTa: z.array(z.string().min(40)).min(1),
    deLamGi: z.string().min(20),
    cachLam: z.string().min(20),
    luuY: z.array(z.string().min(8)).min(1),
    seo: seoSchema,
    slugCu: z.array(slugSchema).default([]),
    capNhat: ngaySchema,
    /** Nhóm món thuộc về. Để trống được, món vẫn có ở trang tất cả món. */
    dip: z.array(slugSchema).default([]),
    trangThai: z.enum(["nhan-dat", "sap-co"]),
    gia: z.number().int().positive(),
    giaTu: z.boolean().default(false),
    kieu: z.array(z.object({ id: z.enum(KIEU_KHAC), cong: z.number().int().nonnegative().default(0) })).min(1),
    mau: z.array(slugSchema).min(1),
    kichThuoc: z.string().min(4),
    nhua: z.string().min(3),
    soNgay: z.tuple([z.number().int().positive(), z.number().int().positive()]),
    /**
     * Vùng khắc tính bằng mm. phong ghi theo thứ tự ưu tiên: chữ quá dài cho phông đầu thì thử phông sau.
     * Cỡ chữ nhỏ nhất in được của từng phông nằm ở brand/brand.json.
     */
    khac: z.object({
      nhan: z.string().min(3),
      goiY: z.string().min(1),
      rongMm: z.number().positive(),
      caoMm: z.number().positive(),
      /** Chữ hoa phải cao ít nhất chừng này thì món mới ra hình, ví dụ món chỉ có một chữ cái. */
      hoaToiThieuMm: z.number().positive().optional(),
      phong: z.array(z.enum(PHONG_KHAC)).min(1),
    }),
    anh: z.array(anhSchema).min(1),
    quyenThietKe: z.enum(["tu-ve", "giay-phep-ban"]),
    thietKe: thietKeSchema.optional(),
    ngayInThu: ngaySchema.optional(),
    /** Đặt được theo danh sách tên ở trang đặt nhóm. */
    datNhom: z.boolean().default(false),
    demo: z.boolean().default(false),
  })
  .superRefine((m, ctx) => {
    const loi = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message: `${m.slug}: ${message}` });
    if (m.soNgay[0] > m.soNgay[1]) loi("soNgay", "số ngày làm bị ngược");
    if ((m.quyenThietKe === "giay-phep-ban") !== Boolean(m.thietKe))
      loi("thietKe", "mẫu theo giấy phép phải ghi tác giả, link gốc và giấy phép, mẫu tự vẽ thì không");
    if (!m.demo) {
      if (!m.anh.some((a) => a.loai === "that")) loi("anh", "món thật phải có ảnh món thật");
      if (m.anh.some((a) => a.loai === "tam" || a.loai === "tac-gia"))
        loi("anh", "còn ảnh của người khác, phải thay bằng ảnh món shop in");
      if (!m.ngayInThu) loi("ngayInThu", "chưa ghi ngày in thử");
    }
  });
export type Mon = z.infer<typeof monSchema>;

export const dipSchema = z
  .object({
    slug: slugSchema,
    ten: z.string().min(2),
    tieuDe: z.string().min(4),
    cauTa: z.string().min(8),
    moDau: z.array(z.string().min(40)).min(1),
    goiY: z.array(z.object({ de: z.string().min(3), ta: z.string().min(20) })).default([]),
    seo: seoSchema,
    slugCu: z.array(slugSchema).default([]),
    capNhat: ngaySchema,
    anhBia: anhSchema,
    /** Món muốn đứng đầu trang dịp, theo thứ tự. Món khác xếp sau. */
    monDau: z.array(slugSchema).default([]),
    ngayLe: ngaySchema.optional(),
    moTu: ngaySchema.optional(),
    hanDat: ngaySchema.optional(),
    thuTu: z.number().int(),
  })
  .superRefine((d, ctx) => {
    const co = [d.ngayLe, d.moTu, d.hanDat].filter(Boolean).length;
    if (co !== 0 && co !== 3)
      ctx.addIssue({
        code: "custom",
        path: ["ngayLe"],
        message: `${d.slug}: dịp có ngày lễ phải ghi đủ ngày lễ, ngày mở, hạn đặt`,
      });
    if (d.moTu && d.hanDat && d.ngayLe && !(d.moTu < d.hanDat && d.hanDat < d.ngayLe))
      ctx.addIssue({
        code: "custom",
        path: ["hanDat"],
        message: `${d.slug}: thứ tự phải là ngày mở, hạn đặt, ngày lễ`,
      });
  });
export type Dip = z.infer<typeof dipSchema>;

export const mauNhuaSchema = z.object({
  id: slugSchema,
  ten: z.string().min(2),
  hex: z.string().regex(/^#[0-9a-f]{6}$/),
  /** Màu chữ trên mẫu xem thử. Nhựa hai màu thì là màu thứ hai, một màu thì là sắc đậm hoặc nhạt hơn cho dễ đọc. */
  hexChu: z.string().regex(/^#[0-9a-f]{6}$/),
});
export type MauNhua = z.infer<typeof mauNhuaSchema>;

/** Thông số ảnh đã thu nhỏ, do scripts/anh.ts ghi ra. */
export const thongSoAnhSchema = z.object({
  ma: z.string(),
  rong: z.number().int().positive(),
  cao: z.number().int().positive(),
  co: z.array(z.number().int().positive()).min(1),
  nen: z.string().regex(/^#[0-9a-f]{6}$/),
});
export type ThongSoAnh = z.infer<typeof thongSoAnhSchema>;

/** Ảnh sẵn sàng để hiện: lời tả đi kèm thông số. */
type AnhMotMau = Pick<AnhMon, "tep" | "ta" | "loai" | "viTri"> & ThongSoAnh;
/**
 * Ảnh có nhiều màu thì phần chính là ảnh màu của shop, theoMau là đủ các màu.
 * cho: những màu khách chọn mà ảnh này đứng ra hiện, gồm cả màu món không có nhưng gần với nó nhất.
 */
export type AnhDayDu = AnhMotMau & { theoMau?: (AnhMotMau & { mau: string; cho: string[] })[] };

export type MonDayDu = Omit<Mon, "mau" | "anh"> & {
  /** Các màu khách chọn được, tức là còn nhựa. */
  mau: MauNhua[];
  /** Màu của món đang hết nhựa. Chỉ dùng để hiện đúng link và món khách đã lưu từ trước. */
  mauHet: MauNhua[];
  anh: AnhDayDu[];
  bac: BacGia;
};

/** Món gợi ý thêm: cùng nhiều dịp hơn thì đứng trước, ngang nhau thì lấy từ món kế tiếp để mỗi trang gợi ý một khác. */
export function monCungDip<T extends Pick<Mon, "slug" | "dip" | "trangThai">>(
  mon: T,
  ds: readonly T[],
  so: number,
): T[] {
  const i = ds.findIndex((m) => m.slug === mon.slug);
  const chung = (m: T) => m.dip.filter((d) => mon.dip.includes(d)).length;
  return [...ds.slice(i + 1), ...ds.slice(0, Math.max(i, 0))]
    .filter((m) => m.trangThai === "nhan-dat" && chung(m) > 0)
    .sort((a, b) => chung(b) - chung(a))
    .slice(0, so);
}

export type DipDayDu = Omit<Dip, "anhBia"> & { anhBia: AnhDayDu; soMon: number };
