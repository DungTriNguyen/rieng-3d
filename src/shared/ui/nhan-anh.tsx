import type { AnhDayDu, LoaiAnh } from "@/domain/mon";
import type { Chu } from "@/shared/config/chu-giao-dien";

type Props = {
  anh: Pick<AnhDayDu, "loai" | "theoMau">;
  /** Ảnh chỉ hiện một màu nhựa này, như ở thẻ Anh bên cạnh. */
  mau?: string;
  chu: Chu;
  /** Ảnh nhỏ, chỉ đủ chỗ cho nhãn ngắn. */
  gon?: boolean;
  /** Thẻ món: điện thoại xếp hai cột nên bỏ phần sau, lời đầu trang đã nói màu trên ảnh là màu xem thử. */
  the?: boolean;
};

/**
 * Ảnh không phải ảnh món thật thì phải ghi rõ trên ảnh (AGENTS.md). Ảnh chụp thật mà khác màu món khách chọn cũng ghi.
 * Nhãn đổi theo màu thì đặt sẵn mọi nhãn trong HTML, CSS hiện đúng một, như ảnh. Nhận chu từ ngoài vì cả máy chủ
 * lẫn trình duyệt đều vẽ.
 */
export function NhanAnh({ anh, mau, chu, gon, the }: Props) {
  const { hinhXemThu, hinhVe, anhTacGia, anhTam, mauXemThu, anhMau } = chu.chung;
  const nhan = { "xem-thu": hinhXemThu, "hinh-ve": hinhVe, "tac-gia": anhTacGia, tam: anhTam };
  const ve = (loai: Exclude<LoaiAnh, "that">, cho?: string) => (
    <span key={cho} className="nhan-anh" data-cho={cho}>
      {nhan[loai]}
      {anh.theoMau && !gon && <span className={the ? "max-sm:hidden" : ""}>, {mauXemThu}</span>}
    </span>
  );
  const ds = mau ? anh.theoMau?.filter((a) => a.cho.includes(mau)) : anh.theoMau;
  const motNhan = !ds || ds.every((a) => a.loai === ds[0]!.loai && !a.lech.length);
  if (motNhan) {
    const { loai } = ds?.[0] ?? anh;
    return loai === "that" ? null : ve(loai);
  }
  return (
    <span className="nhan-mau">
      {ds.map(({ loai, tenMau, cho, lech }) => {
        if (loai !== "that") return ve(loai, cho.join(" "));
        const sai = mau ? lech.filter((x) => x === mau) : lech;
        if (!sai.length) return null;
        return (
          <span key={tenMau} className="nhan-anh" data-cho={mau ? undefined : sai.join(" ")}>
            {anhMau(tenMau.toLowerCase())}
          </span>
        );
      })}
    </span>
  );
}
