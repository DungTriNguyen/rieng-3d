import { useCallback, useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { DS_TEP_SUA, laTepSua, type TepSua } from "@/domain/tep-sua";
import { Logo } from "@/shared/ui/logo";
import type { DanhMuc, KetQuaDuaLen, LoiO, TepDaLuu, TrangThai } from "../chung/api";
import { tinhTrang } from "../chung/tinh-trang";
import { chuChung } from "./chu";
import { mucCuaHang } from "./cua-hang";
import { mucDieuKhoan } from "./dieu-khoan";
import { mucGiaNhom } from "./gia-nhom";
import { goi, type KetQua } from "./goi";
import { KhungSua } from "./khung-sua";
import { mucMauHet } from "./mau-het";
import { mucMonSua } from "./mon-sua";
import type { MucBatKy } from "./muc";
import { TrangDau } from "./trang-dau";

const MUC: Record<TepSua, MucBatKy> = {
  "mon-sua": mucMonSua,
  "mau-het": mucMauHet,
  "gia-nhom": mucGiaNhom,
  "dieu-khoan": mucDieuKhoan,
  "cua-hang": mucCuaHang,
};

/** Hỏi lại web khách sau chừng này, trong lúc chờ dựng xong. */
const HOI_LAI = 10_000;

const nghe = (f: () => void) => {
  addEventListener("hashchange", f);
  return () => removeEventListener("hashchange", f);
};
const useTrang = () => useSyncExternalStore(nghe, () => location.hash.replace(/^#\/?/, ""));

/** go: những gì đang nằm trong các ô. daLuu: các ô lúc vừa lưu, để biết có gì chưa lưu. */
type Tep = { go: unknown; daLuu: string; lan: number };
type DuLieu = { danhMuc: DanhMuc; tep: Record<TepSua, Tep> };
type TinhHinh = { t: TrangThai; bayGio: number };

const moTep = (ten: TepSua, x: TepDaLuu, danhMuc: DanhMuc): Tep => {
  const go = MUC[ten].raGo(x.noiDung, danhMuc);
  return { go, daLuu: JSON.stringify(go), lan: x.lan };
};

async function taiDuLieu(): Promise<KetQua<DuLieu>> {
  const [dm, ...ds] = await Promise.all([
    goi<DanhMuc>("GET", "/api/danh-muc"),
    ...DS_TEP_SUA.map((t) => goi<TepDaLuu>("GET", `/api/tep/${t}`)),
  ]);
  if (!dm.duoc) return dm;
  const tep = {} as Record<TepSua, Tep>;
  for (const [i, t] of DS_TEP_SUA.entries()) {
    const kq = ds[i]!;
    if (!kq.duoc) return kq;
    tep[t] = moTep(t, kq.than, dm.than);
  }
  return { duoc: true, than: { danhMuc: dm.than, tep } };
}

/** Chưa có tên miền thì trang quản trị đoán địa chỉ web khách từ địa chỉ của chính nó. */
const diaChiWeb = (t: TrangThai | undefined) => {
  const tuWeb = t?.web?.diaChi;
  if (tuWeb?.startsWith("https://")) return tuWeb;
  return location.hostname.includes("-quan-tri.") ? `https://${location.hostname.replace("-quan-tri.", ".")}` : null;
};

export function UngDung() {
  const duong = useTrang();
  const [trang = "", con] = duong.split("/");
  useLayoutEffect(() => {
    scrollTo(0, 0);
  }, [duong]);
  const [th, datTh] = useState<TinhHinh | null>(null);
  const [dl, datDl] = useState<DuLieu | null>(null);
  const [lanGoi, datLanGoi] = useState<KetQuaDuaLen["goi"] | null>(null);
  const [dangDua, datDangDua] = useState(false);
  const [loi, datLoi] = useState<string | null>(null);
  const [loiTai, datLoiTai] = useState<string | null>(null);

  const nhan = useCallback((kq: KetQua<TrangThai>) => {
    if (kq.duoc) datTh({ t: kq.than, bayGio: Date.now() });
    else datLoiTai(kq.loi[0]?.chu ?? chuChung.matMang);
  }, []);
  const hoi = useCallback(() => goi<TrangThai>("GET", "/api/trang-thai").then(nhan), [nhan]);

  useEffect(() => {
    void hoi();
    void taiDuLieu().then((kq) => {
      if (kq.duoc) datDl(kq.than);
      else datLoiTai(kq.loi[0]?.chu ?? chuChung.matMang);
    });
  }, [hoi]);

  const tt = th && tinhTrang(th.t, lanGoi, th.bayGio);
  const dangCho = tt?.kieu === "dang-dung";
  useEffect(() => {
    if (!dangCho) return;
    const id = setInterval(() => {
      if (!document.hidden) void hoi();
    }, HOI_LAI);
    return () => clearInterval(id);
  }, [dangCho, hoi]);

  const datTep = (ten: TepSua, sua: (cu: Tep) => Tep) =>
    datDl((cu) => cu && { ...cu, tep: { ...cu.tep, [ten]: sua(cu.tep[ten]) } });
  const chuaLuu = dl ? DS_TEP_SUA.filter((t) => JSON.stringify(dl.tep[t].go) !== dl.tep[t].daLuu) : [];
  const coChuaLuu = chuaLuu.length > 0;
  useEffect(() => {
    if (!coChuaLuu) return;
    const giu = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", giu);
    return () => removeEventListener("beforeunload", giu);
  }, [coChuaLuu]);

  const luu = async ({ danhMuc, tep }: DuLieu, ten: TepSua, noiDung: unknown): Promise<LoiO[]> => {
    const kq = await goi<TepDaLuu>("PUT", `/api/tep/${ten}`, { noiDung, lan: tep[ten].lan });
    if (!kq.duoc) return kq.loi;
    datTep(ten, () => moTep(ten, kq.than, danhMuc));
    datLanGoi(null);
    // Mục Giá đặt nhóm hiện tên và giá lẻ của món, nên sửa món xong thì lấy lại danh mục.
    const dm = ten === "mon-sua" && (await goi<DanhMuc>("GET", "/api/danh-muc"));
    if (dm && dm.duoc) datDl((cu) => cu && { ...cu, danhMuc: dm.than });
    await hoi();
    return [];
  };
  const duaLen = async () => {
    datDangDua(true);
    datLoi(null);
    const kq = await goi<KetQuaDuaLen>("POST", "/api/dua-len-web");
    if (kq.duoc) datLanGoi(kq.than.goi);
    else datLoi(kq.loi[0]?.chu ?? chuChung.matMang);
    await hoi();
    datDangDua(false);
  };

  const web = diaChiWeb(th?.t);
  return (
    <>
      <header className="flex min-h-16 items-center gap-3 bien">
        <a href="#/" className="flex min-h-11 items-center gap-3">
          <Logo className="h-7 w-auto" />
          <span className="font-semibold">{chuChung.ten}</span>
        </a>
        {web && (
          <a
            href={web}
            target="_blank"
            rel="noreferrer"
            className="ml-auto inline-flex min-h-11 items-center underline underline-offset-4"
          >
            {chuChung.xemWeb}
          </a>
        )}
      </header>
      <main className="bien pt-4">
        {loiTai ? (
          <div role="alert" className="grid justify-items-start gap-4">
            <p>{loiTai}</p>
            <button type="button" onClick={() => location.reload()} className="nut nut-chinh">
              {chuChung.taiLai}
            </button>
          </div>
        ) : !tt || !dl ? (
          <p role="status">{chuChung.dangTai}</p>
        ) : laTepSua(trang) ? (
          <KhungSua
            key={trang}
            ten={trang}
            con={con}
            muc={MUC[trang]}
            go={dl.tep[trang].go}
            chuaLuu={chuaLuu.includes(trang)}
            danhMuc={dl.danhMuc}
            doi={(x) => datTep(trang, (cu) => ({ ...cu, go: typeof x === "function" ? x(cu.go) : x }))}
            luu={(noiDung) => luu(dl, trang, noiDung)}
          />
        ) : (
          <TrangDau
            tinhTrang={tt}
            daSua={th.t.daSua}
            chuaLuu={chuaLuu}
            dangDua={dangDua}
            loi={loi}
            duaLen={() => void duaLen()}
          />
        )}
      </main>
    </>
  );
}
