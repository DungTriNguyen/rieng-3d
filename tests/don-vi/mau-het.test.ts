import { describe, expect, it } from "vitest";
import { docThamSo } from "@/domain/lien-ket";
import { xetMau } from "@/domain/mau";
import { loiMauHet } from "@/domain/mau-het";
import { taoKho } from "@/data";
import { duLieuTho, TEP_GOC } from "@/data/tep";
import { cssMau, maDatMau } from "@/shared/lib/css-mau";

type Mau = { id: string; hex: string };
const kho = (het: unknown) => taoKho(duLieuTho({ ...TEP_GOC, "mau-het": het }, "vi"));
const ma = (ds: { id: string }[]) => ds.map((m) => m.id);

describe("màu nhựa hết hàng", () => {
  it("biến mất khỏi bảng màu của web và của từng món", async () => {
    const k = kho(["do"]);
    expect(ma(k.dsMau())).toEqual(["cam", "xanh-la", "trang", "den"]);
    expect(ma(k.dsMauHet())).toEqual(["do"]);
    for (const m of await k.dsMon()) {
      expect(ma(m.mau)).not.toContain("do");
      expect(ma(m.mauHet)).toEqual(["do"]);
    }
  });

  it("màu của shop hết thì màu còn hàng kế tiếp thế chỗ, ảnh mở ra cũng theo màu đó", async () => {
    const k = kho(["cam"]);
    expect(k.dsMau()[0]!.id).toBe("do");
    expect((await k.mon("can-nha-nho"))!.anh[0]!.tep).toBe("can-nha-nho-1-do");
    expect(cssMau(k.dsMau(), k.dsMauHet())).toContain(':root:not([data-mau]),[data-mau="do"]{');
  });

  it("vẫn giữ ảnh và màu cho link khách đã gửi từ trước, mỗi màu hiện đúng một ảnh", async () => {
    const k = kho(["do"]);
    const anh = (await k.mon("can-nha-nho"))!.anh[0]!;
    expect(anh.theoMau!.map((a) => a.cho)).toEqual([["cam"], ["do"], ["xanh-la"], ["trang"], ["den"]]);
    expect(cssMau(k.dsMau(), k.dsMauHet())).toContain('[data-mau="do"]{--mau:');
  });

  it("phải còn ít nhất một màu cho mỗi món, mã màu cũ thì bỏ qua", () => {
    const mau = [{ id: "cam" }, { id: "do" }];
    const mon = [
      { ten: "Căn nhà", mau: ["cam", "do"] },
      { ten: "Móc khóa", mau: ["do"] },
    ];
    expect(loiMauHet([], mau, mon)).toBeNull();
    expect(loiMauHet(["cam"], mau, mon)).toBeNull();
    expect(loiMauHet(["do"], mau, mon)).toContain("Móc khóa");
    expect(loiMauHet(["cam", "do"], mau, mon)).toContain("ít nhất một màu");
    expect(loiMauHet(["tim"], mau, mon)).toBeNull();
  });

  it("tệp trong repo chỉ ghi mã màu có thật", () => {
    const mau = TEP_GOC["mau-nhua"].map((m) => m.id);
    expect((TEP_GOC["mau-het"] as string[]).filter((id) => !mau.includes(id))).toEqual([]);
    expect(() => kho(["cam", "do", "xanh-la", "trang", "den"])).toThrow("ít nhất một màu");
  });
});

describe("món hiện màu nào", () => {
  const [cam, xanh, den, doHet] = ["cam", "xanh-la", "den", "do"].map((id) =>
    TEP_GOC["mau-nhua"].find((m) => m.id === id)!,
  ) as unknown as [Mau, Mau, Mau, Mau];
  const ds = [xanh, den, cam];
  const mon = { mau: [xanh, den], mauHet: [doHet] };
  const xet = (link: string | null, nho: string, m = mon) => xetMau(link, nho, m, ds);

  it("link đi trước màu đã nhớ, không có gì thì theo màu đầu của món", () => {
    expect(xet("den", "xanh-la")).toEqual({ mau: "den", theoLink: true });
    expect(xet(null, "den")).toEqual({ mau: "den", theoLink: false });
    expect(xet(null, "")).toEqual({ mau: "xanh-la", theoLink: false });
    expect(xet("<la>", "den")).toEqual({ mau: "den", theoLink: false });
  });

  it("màu món không có thì lấy màu gần nhất và nói ra", () => {
    expect(xet(null, "cam").thieu).toBe(cam);
    expect(xet("cam", "den").thieu).toBe(cam);
  });

  it("màu trên link đã hết nhựa thì nói ra, màu đã nhớ mà hết thì theo màu của shop như cả web", () => {
    expect(xet("do", "xanh-la")).toMatchObject({ thieu: doHet, theoLink: true });
    expect(xet(null, "do")).toEqual({ mau: "xanh-la", theoLink: false });
  });

  it("trang xem lại tính cả màu đã hết, nên hiện đúng màu khách đã đặt", () => {
    expect(xet("do", "", { mau: [xanh, den, doHet], mauHet: [doHet] })).toEqual({ mau: "do", theoLink: true });
  });
});

describe("màu lúc mở trang", () => {
  const mo = (duong: string, daNho: string | null) => {
    const d: { mau?: string } = {};
    const [path, tim = ""] = duong.split("?");
    const chay = new Function("location", "localStorage", "document", maDatMau(["cam", "trang"], ["do"]));
    chay({ pathname: path, search: `?${tim}` }, { getItem: () => daNho }, { documentElement: { dataset: d } });
    return d.mau;
  };
  it("nhớ màu khách đã chọn, trừ khi màu đó hết hàng", () => {
    expect([mo("/", "trang"), mo("/", "do"), mo("/", "la"), mo("/", null)]).toEqual([
      "trang",
      undefined,
      undefined,
      undefined,
    ]);
  });
  it("link xem lại có màu đã hết thì vẫn hiện đúng màu đó, trang món thì không", () => {
    expect(mo("/xem/can-nha-nho?mau=do", "trang")).toBe("do");
    expect(mo("/en/xem/can-nha-nho?mau=do", null)).toBe("do");
    expect(mo("/mon/can-nha-nho?mau=do", null)).toBeUndefined();
    expect(mo("/mon/can-nha-nho?mau=trang", "cam")).toBe("trang");
    expect(mo("/xem/can-nha-nho", "do")).toBeUndefined();
  });
});

it("link có màu món không còn thì nói lại màu khách đã muốn", () => {
  const mon = { kieu: [{ id: "chim" as const }], mau: [{ id: "cam" }] };
  expect(docThamSo("?mau=do", mon)).toMatchObject({ muonMau: "do", chon: { mau: "cam" } });
  expect(docThamSo("", mon)).toMatchObject({ muonMau: null });
});
