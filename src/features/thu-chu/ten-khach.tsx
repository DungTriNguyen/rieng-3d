"use client";

import { chuanHoa } from "@/domain/chu-khac";
import { useTen } from "./ten";

/** Tên khách đang gõ, chen được vào câu do máy chủ vẽ. Chưa gõ thì hiện chữ dự phòng, HTML dựng sẵn cũng vậy. */
export function TenKhach({ khong }: { khong: string }) {
  return <>{chuanHoa(useTen()) || khong}</>;
}
