/** Chép chữ vào bộ nhớ tạm. Trình duyệt trong Zalo, Facebook có khi chặn, lúc đó trả về false. */
export async function chep(noiDung: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(noiDung);
    return true;
  } catch {
    return false;
  }
}
