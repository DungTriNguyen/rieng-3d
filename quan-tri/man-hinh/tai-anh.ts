import type { DaTaiAnh } from "../chung/api";
import { maAnh } from "../chung/ma-anh";
import { chuMonSua } from "./chu";
import { goi } from "./goi";

const CANH_DAI = 1800;
/** Trang món hiện ảnh rộng tới chừng này điểm ảnh, nhỏ hơn thì nhòe. */
const CANH_NGAN_IT_NHAT = 900;

const veLai = (hinh: ImageBitmap): Promise<Blob | null> => {
  const ti = Math.min(1, CANH_DAI / Math.max(hinh.width, hinh.height));
  const khung = document.createElement("canvas");
  khung.width = Math.round(hinh.width * ti);
  khung.height = Math.round(hinh.height * ti);
  const but = khung.getContext("2d")!;
  // Ảnh PNG trong suốt thì lót nền trắng, không thì JPEG thành nền đen.
  but.fillStyle = "white";
  but.fillRect(0, 0, khung.width, khung.height);
  but.imageSmoothingQuality = "high";
  but.drawImage(hinh, 0, 0, khung.width, khung.height);
  return new Promise((xong) => khung.toBlob(xong, "image/jpeg", 0.88));
};

/**
 * Thu nhỏ ảnh ngay trên máy rồi mới gửi, nên 4G cũng nhanh. Vẽ lại ảnh cũng bỏ luôn vị trí và giờ chụp ghi trong tệp.
 * Trả về mã ảnh, hoặc câu báo lỗi.
 */
export async function taiAnh(tep: File): Promise<{ ma: string } | { loi: string }> {
  const hinh = await createImageBitmap(tep).catch(() => null);
  if (!hinh) return { loi: chuMonSua.khongDoc(tep.name) };
  if (Math.min(hinh.width, hinh.height) < CANH_NGAN_IT_NHAT)
    return { loi: chuMonSua.anhNho(tep.name, hinh.width, hinh.height, CANH_NGAN_IT_NHAT) };
  const nho = await veLai(hinh);
  hinh.close();
  if (!nho) return { loi: chuMonSua.khongDoc(tep.name) };
  const kq = await goi<DaTaiAnh>("PUT", `/api/anh/${await maAnh(await nho.arrayBuffer())}`, nho);
  return kq.duoc ? kq.than : { loi: `${tep.name}: ${kq.loi[0]?.chu}` };
}
