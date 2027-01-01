import type { AnhDayDu } from "@/domain/mon";
import type { Chu } from "@/shared/config/chu-giao-dien";

type Props = {
  anh: Pick<AnhDayDu, "loai" | "theoMau">;
  chu: Chu;
  /** Ảnh nhỏ, chỉ đủ chỗ cho nhãn ngắn. */
  gon?: boolean;
  /** Thẻ món: điện thoại xếp hai cột nên bỏ phần sau, lời đầu trang đã nói màu trên ảnh là màu xem thử. */
  the?: boolean;
};

/** Ảnh không phải ảnh món thật thì phải ghi rõ trên ảnh (AGENTS.md). Nhận chu từ ngoài vì cả máy chủ lẫn trình duyệt đều vẽ. */
export function NhanAnh({ anh: { loai, theoMau }, chu, gon, the }: Props) {
  if (loai === "that") return null;
  const { hinhXemThu, hinhVe, anhTacGia, anhTam } = chu.chung;
  const nhan = { "xem-thu": hinhXemThu, "hinh-ve": hinhVe, "tac-gia": anhTacGia, tam: anhTam };
  return (
    <span className="nhan-anh">
      {nhan[loai]}
      {theoMau && !gon && <span className={the ? "max-sm:hidden" : ""}>, {chu.chung.mauXemThu}</span>}
    </span>
  );
}
