import { describe, expect, it } from "vitest";
import chuDe from "@/content/chu-de.json";
import mon from "@/content/mon.json";
import nguonAnh from "@/content/nguon-anh.json";
import mau from "@/content/mau-nhua.json";
import anh from "@/content/anh.json";
import cuaHang from "@/content/cua-hang.json";
import giaNhom from "@/content/gia-nhom.json";
import hoiDap from "@/content/hoi-dap.json";
import dieuKhoan from "@/content/dieu-khoan.json";
import chinhSach from "@/content/chinh-sach.json";
import { getKho, taoKho } from "@/data";
import { diaChiCu } from "../../scripts/dia-chi-cu";

const tho = {
  mon,
  monSua: {},
  dip: chuDe,
  mau,
  mauHet: [],
  anh,
  hoiDap,
  dieuKhoan,
  giaNhom,
  cuaHang,
  chinhSach,
  nguonAnh,
};
const nha = mon.find((m) => m.slug === "can-nha-nho")!;
/** Một mẫu của người khác, dùng để thử luật giấy phép. Món đang bày đều do shop tự vẽ. */
const thietKe = { ten: "Little house", tacGia: "Ai Đó", link: "https://vi.du/mau", giayPhep: "CC BY 4.0" };
const theoGiayPhep = { quyenThietKe: "giay-phep-ban", thietKe };
/** Thay một món rồi dựng lại kho dữ liệu. */
const voi = (goc: { slug: string }, sua: object) => () =>
  taoKho({ ...tho, mon: mon.map((m) => (m.slug === goc.slug ? { ...m, ...sua } : m)) });
const that = { demo: false, ngayInThu: "2027-01-10" };

describe("dữ liệu đang dùng", () => {
  it("qua hết phần kiểm, và ẩn dịp chưa đủ 3 món", async () => {
    expect((await getKho("vi").dsDip()).map((d) => d.slug)).toEqual(["ban-lam-viec"]);
    const con2 = mon.filter((m) => m.dip.includes("ban-lam-viec") && m.trangThai === "nhan-dat").slice(2);
    const it2 = taoKho({
      ...tho,
      mon: mon.map((m) => (con2.includes(m) ? { ...m, trangThai: "sap-co" } : m)),
    });
    expect((await it2.dsDip()).map((d) => d.slug)).not.toContain("ban-lam-viec");
    expect(await it2.dip("ban-lam-viec")).toBeNull();
  });
  it("mẫu của người khác thì ghi đủ tác giả, link gốc và giấy phép cho bán, cho sửa", async () => {
    for (const m of await getKho("vi").dsMon()) expect(Boolean(m.thietKe)).toBe(m.quyenThietKe === "giay-phep-ban");
  });
  it("món không thuộc nhóm nào vẫn có trang riêng", async () => {
    expect((await getKho("vi").mon("moc-khoa-ten"))?.dip).toEqual([]);
  });
  it("mọi món đang là mẫu, tự vẽ, và có đủ năm màu nhựa", async () => {
    for (const m of await getKho("vi").dsMon()) {
      expect(m.demo).toBe(true);
      expect(m.quyenThietKe).toBe("tu-ve");
      expect(m.mau).toHaveLength(5);
    }
  });
});

describe("dữ liệu sai thì dừng", () => {
  it("món thật còn ảnh mượn, thiếu ảnh thật hoặc thiếu ngày in thử", () => {
    expect(voi(nha, that)).toThrow(/ảnh món thật/);
    const anhThat = [{ ...nha.anh[0], loai: "that" }];
    expect(voi(nha, { ...that, anh: anhThat, ngayInThu: undefined })).toThrow(/ngày in thử/);
    expect(voi(nha, { ...that, anh: anhThat })).not.toThrow();
  });
  it("thiếu tiêu đề, thiếu lời tả ảnh, thiếu ảnh, sai dịp, sai màu, trùng địa chỉ", () => {
    expect(voi(nha, { seo: { tieuDe: "", moTa: nha.seo.moTa } })).toThrow();
    expect(voi(nha, { anh: [{ ...nha.anh[0], ta: "" }] })).toThrow();
    expect(voi(nha, { anh: [{ ...nha.anh[0], tep: "khong-co" }] })).toThrow(/npm run anh/);
    expect(voi(nha, { dip: ["khong-co"] })).toThrow(/không có dịp/);
    expect(voi(nha, { mau: ["khong-co"] })).toThrow(/không có màu/);
    expect(voi(nha, { slug: "ten-dung" })).toThrow(/trùng/);
  });
});

describe("mẫu lấy theo giấy phép", () => {
  it("dừng khi thiếu tác giả, khi giấy phép cấm bán hoặc cấm sửa", () => {
    expect(voi(nha, theoGiayPhep)).not.toThrow();
    expect(voi(nha, { quyenThietKe: "giay-phep-ban" })).toThrow(/tác giả/);
    expect(voi(nha, { thietKe })).toThrow(/tác giả/);
    for (const giayPhep of ["CC BY-NC 4.0", "CC BY-ND 4.0", "CC BY-NC-SA 4.0"])
      expect(voi(nha, { ...theoGiayPhep, thietKe: { ...thietKe, giayPhep } })).toThrow();
  });
  it("món thật không dùng ảnh của tác giả mẫu, phải là ảnh món shop in", () => {
    const anh = [
      { ...nha.anh[0], loai: "that" },
      { ...nha.anh[0], loai: "tac-gia" },
    ];
    expect(voi(nha, { ...that, anh })).toThrow(/ảnh của người khác/);
  });
});

describe("bài viết và chính sách", () => {
  it("điền con số từ dieu-khoan.json, không để sót dấu ngoặc", async () => {
    const chu = JSON.stringify(await Promise.all([getKho("vi").dsChinhSach(), getKho("vi").hoiDap()]));
    expect(chu).not.toMatch(/\{\w+\}/);
    expect(chu).toContain(`cọc ${dieuKhoan.datCocPhanTram}%`);
    const sai = [{ ...hoiDap[0], dap: "Shop bảo hành {baoHanh} ngày cho mọi món." }];
    expect(() => taoKho({ ...tho, hoiDap: sai })).toThrow(/baoHanh/);
  });
});

describe("địa chỉ cũ", () => {
  it("chuyển hướng vĩnh viễn sang địa chỉ mới", async () => {
    const { mkdtempSync, writeFileSync } = await import("node:fs");
    const thuMuc = mkdtempSync("/tmp/dia-chi-cu-");
    writeFileSync(`${thuMuc}/mon.json`, JSON.stringify([{ slug: "moi", slugCu: ["cu"] }]));
    for (const t of ["chu-de", "chinh-sach"]) writeFileSync(`${thuMuc}/${t}.json`, JSON.stringify([{ slug: "tet" }]));
    expect(diaChiCu(thuMuc)).toEqual([
      { source: "/mon/cu", destination: "/mon/moi", permanent: true },
      { source: "/en/mon/cu", destination: "/en/mon/moi", permanent: true },
    ]);
  });
});
