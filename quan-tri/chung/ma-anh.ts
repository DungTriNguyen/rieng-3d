/** Mã của một ảnh: 16 ký tự đầu của SHA-256. Trình duyệt tính để đặt tên, máy chủ tính lại để chắc ảnh gửi lên còn nguyên. */
export async function maAnh(than: ArrayBuffer): Promise<string> {
  const bam = new Uint8Array(await crypto.subtle.digest("SHA-256", than));
  return Array.from(bam.slice(0, 8), (x) => x.toString(16).padStart(2, "0")).join("");
}
