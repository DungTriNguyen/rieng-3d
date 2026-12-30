import type { MauNhua } from "@/domain/mon";

type Props = {
  nhan: string;
  /** Tên nhóm nút, mỗi chỗ trên trang một tên. */
  ten: string;
  ds: Pick<MauNhua, "id" | "ten" | "hex">[];
  chon: string;
  dat: (id: string) => void;
};

/** Hàng chấm màu nhựa. */
export function ChonMau({ nhan, ten, ds, chon, dat }: Props) {
  return (
    <fieldset>
      <legend className="sr-only">{nhan}</legend>
      <div className="flex flex-wrap gap-2">
        {ds.map((m) => (
          <label key={m.id} className="o-mau">
            <input type="radio" name={ten} checked={chon === m.id} onChange={() => dat(m.id)} />
            <i style={{ background: m.hex }} aria-hidden="true" />
            <span className="sr-only">{m.ten}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
