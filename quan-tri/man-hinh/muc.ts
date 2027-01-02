import type { ComponentType } from "react";
import type { DanhMuc } from "../chung/api";

/** Phần thân của một màn hình sửa. go là những gì đang nằm trong các ô, giữ nguyên chữ người dùng gõ. */
export type PropsThan<G> = {
  go: G;
  /** Việc xong trễ, như tải ảnh, thì đưa vào một hàm để sửa trên chữ mới nhất chứ không đè chữ vừa gõ. */
  doi: (go: G | ((cu: G) => G)) => void;
  /** Lỗi của một ô, theo tên ô máy chủ trả về, ví dụ "lienHe.zalo". */
  loi: (o: string) => string | undefined;
  danhMuc: DanhMuc;
  /** Phần đang mở bên trong mục, ví dụ địa chỉ của một món. Mục không chia phần thì bỏ qua. */
  con: string | undefined;
};

/** N: nội dung tệp như trong content/. G: những gì nằm trong các ô. */
type Muc<N, G> = {
  raGo: (noiDung: N, danhMuc: DanhMuc) => G;
  /** Ô gõ sai thì gửi nguyên chữ đó lên, để máy chủ báo đúng ô. Không tự đoán hay bỏ qua. */
  tuGo: (go: G) => unknown;
  Than: ComponentType<PropsThan<G>>;
  /** Chỉ cho mục chia thành nhiều phần. */
  chia?: {
    /** Tên của phần đang mở. undefined là không có phần này. */
    ten: (go: G, con: string) => string | undefined;
    veDau: string;
    /** Ô sai nằm ở phần nào, để mở đúng phần đó. */
    cuaO: (o: string) => string;
  };
};

/** Mỗi mục có kiểu ô riêng. Khung sửa chỉ chuyển qua lại, không nhìn vào trong, nên bên ngoài là unknown. */
export type MucBatKy = Muc<unknown, unknown>;
export const taoMuc = <N, G>(m: Muc<N, G>): MucBatKy => m as unknown as MucBatKy;
