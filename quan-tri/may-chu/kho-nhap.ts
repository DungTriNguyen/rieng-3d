import type { D1Database } from "@cloudflare/workers-types";
import type { BanDang } from "@/domain/ban-dang";
import { laTepSua, type TepSua } from "@/domain/tep-sua";

/**
 * Các bước dựng bảng, chạy theo thứ tự, mỗi bước một lần. Muốn đổi bảng thì thêm bước mới ở cuối, không sửa bước cũ.
 * Chạy ngay trong Worker vì khóa mặc định của Cloudflare Builds không có quyền D1.
 */
const BUOC: readonly string[][] = [
  [
    "CREATE TABLE IF NOT EXISTS ban_nhap (ten TEXT PRIMARY KEY, noi_dung TEXT NOT NULL, lan INTEGER NOT NULL, luc TEXT NOT NULL)",
    "CREATE TABLE IF NOT EXISTS ban_dang (ban INTEGER PRIMARY KEY AUTOINCREMENT, tep TEXT NOT NULL, luc TEXT NOT NULL)",
  ],
];

export async function taoBang(db: D1Database): Promise<void> {
  await db.prepare("CREATE TABLE IF NOT EXISTS di_tru (buoc INTEGER PRIMARY KEY)").run();
  const xong = (await db.prepare("SELECT max(buoc) AS b FROM di_tru").first<number>("b")) ?? 0;
  for (const [i, lenh] of BUOC.entries()) {
    if (i < xong) continue;
    await db.batch([
      ...lenh.map((l) => db.prepare(l)),
      db.prepare("INSERT OR IGNORE INTO di_tru (buoc) VALUES (?)").bind(i + 1),
    ]);
  }
}

export type Nhap = { noiDung: unknown; lan: number };

export async function docNhap(db: D1Database): Promise<Partial<Record<TepSua, Nhap>>> {
  const { results } = await db
    .prepare("SELECT ten, noi_dung, lan FROM ban_nhap ORDER BY ten")
    .all<{ ten: string; noi_dung: string; lan: number }>();
  return Object.fromEntries(
    results.filter((r) => laTepSua(r.ten)).map((r) => [r.ten, { noiDung: JSON.parse(r.noi_dung), lan: r.lan }]),
  );
}

/** lan là số lần đã lưu mà người sửa đang thấy. Trả về false khi máy khác đã lưu chen vào. */
export async function ghiNhap(db: D1Database, ten: TepSua, noiDung: unknown, lan: number): Promise<boolean> {
  const chu = JSON.stringify(noiDung);
  const luc = new Date().toISOString();
  const lenh = lan
    ? db
        .prepare("UPDATE ban_nhap SET noi_dung = ?, luc = ?, lan = lan + 1 WHERE ten = ? AND lan = ?")
        .bind(chu, luc, ten, lan)
    : db
        .prepare("INSERT INTO ban_nhap (noi_dung, luc, ten, lan) VALUES (?, ?, ?, 1) ON CONFLICT DO NOTHING")
        .bind(chu, luc, ten);
  return (await lenh.run()).meta.changes === 1;
}

export async function banMoiNhat(db: D1Database): Promise<BanDang | null> {
  const r = await db
    .prepare("SELECT ban, tep, luc FROM ban_dang ORDER BY ban DESC LIMIT 1")
    .first<{ ban: number; tep: string; luc: string }>();
  return r && { ban: r.ban, luc: r.luc, tep: JSON.parse(r.tep) as BanDang["tep"] };
}

export async function themBan(db: D1Database, tep: BanDang["tep"]): Promise<BanDang> {
  const luc = new Date().toISOString();
  const ban = await db
    .prepare("INSERT INTO ban_dang (tep, luc) VALUES (?, ?) RETURNING ban")
    .bind(JSON.stringify(tep), luc)
    .first<number>("ban");
  if (!ban) throw new Error("D1 không trả về số bản");
  return { ban, luc, tep };
}
