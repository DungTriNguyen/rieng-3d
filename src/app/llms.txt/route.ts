import { hienGia, hienSoNgay } from "@/domain/gia";
import { monLenGoogle } from "@/domain/len-google";
import { getKho } from "@/data";
import { thuongHieu } from "@/shared/config/brand";
import { chuTheo } from "@/shared/config/chu-theo";
import { diaChi } from "@/shared/lib/seo";

export const dynamic = "force-static";

/** Bản tóm tắt cho trợ lý AI, sinh từ cùng dữ liệu với web. Google nói tệp này không giúp cũng không hại SEO. */
export async function GET() {
  const chu = chuTheo("vi");
  const mon = (await getKho("vi").dsMon()).filter((m) => monLenGoogle(m) && m.trangThai === "nhan-dat");
  const dong = mon.map(
    (m) =>
      `- [${m.ten}](${diaChi(`/mon/${m.slug}`)}): ${hienGia(m, "vi")}, làm ${hienSoNgay(m.soNgay, "vi")}. ${m.cauTa}`,
  );
  const bai = [
    `# ${thuongHieu.ten}`,
    "",
    `> ${chu.chan.gioiThieu}`,
    "",
    `English version: ${diaChi("/", "en")}. Add /en before any path.`,
    "",
    ...(dong.length ? [`## ${chu.trangChu.dangNhan}`, "", ...dong] : []),
    "",
  ];
  return new Response(bai.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
