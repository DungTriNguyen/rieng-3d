import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { CuaHang } from "@/domain/cua-hang";
import { Logo } from "@/shared/ui/logo";
import type { KetQuaDuaLen, LoiO, TepDaLuu, TrangThai } from "../chung/api";
import { tinhTrang } from "../chung/tinh-trang";
import { chuChung } from "./chu";
import { TrangCuaHang } from "./cua-hang";
import { goi, type KetQua } from "./goi";
import { TrangDau } from "./trang-dau";

/** Hỏi lại web khách sau chừng này, trong lúc chờ dựng xong. */
const HOI_LAI = 10_000;

const nghe = (f: () => void) => {
  addEventListener("hashchange", f);
  return () => removeEventListener("hashchange", f);
};
const useTrang = () => useSyncExternalStore(nghe, () => location.hash.replace(/^#\/?/, ""));

type Tep = { noiDung: CuaHang; daLuu: string; lan: number };
type TinhHinh = { t: TrangThai; bayGio: number };

/** Chưa có tên miền thì trang quản trị đoán địa chỉ web khách từ địa chỉ của chính nó. */
const diaChiWeb = (t: TrangThai | undefined) => {
  const tuWeb = t?.web?.diaChi;
  if (tuWeb?.startsWith("https://")) return tuWeb;
  return location.hostname.includes("-quan-tri.") ? `https://${location.hostname.replace("-quan-tri.", ".")}` : null;
};

export function UngDung() {
  const trang = useTrang();
  const [th, datTh] = useState<TinhHinh | null>(null);
  const [tep, datTep] = useState<Tep | null>(null);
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
    void goi<TepDaLuu>("GET", "/api/tep/cua-hang").then((kq) => {
      if (!kq.duoc) return datLoiTai(kq.loi[0]?.chu ?? chuChung.matMang);
      const noiDung = kq.than.noiDung as CuaHang;
      datTep({ noiDung, daLuu: JSON.stringify(noiDung), lan: kq.than.lan });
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

  const chuaLuu = !!tep && JSON.stringify(tep.noiDung) !== tep.daLuu;
  useEffect(() => {
    if (!chuaLuu) return;
    const giu = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", giu);
    return () => removeEventListener("beforeunload", giu);
  }, [chuaLuu]);

  const luu = async (noiDung: CuaHang): Promise<LoiO[]> => {
    const kq = await goi<TepDaLuu>("PUT", "/api/tep/cua-hang", { noiDung, lan: tep?.lan ?? 0 });
    if (!kq.duoc) return kq.loi;
    datTep({ noiDung: kq.than.noiDung as CuaHang, daLuu: JSON.stringify(kq.than.noiDung), lan: kq.than.lan });
    datLanGoi(null);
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
        ) : !tt || !tep ? (
          <p role="status">{chuChung.dangTai}</p>
        ) : trang === "cua-hang" ? (
          <TrangCuaHang
            noiDung={tep.noiDung}
            chuaLuu={chuaLuu}
            doi={(noiDung) => datTep({ ...tep, noiDung })}
            luu={luu}
          />
        ) : (
          <TrangDau tinhTrang={tt} daSua={th.t.daSua} dangDua={dangDua} loi={loi} duaLen={() => void duaLen()} />
        )}
      </main>
    </>
  );
}
