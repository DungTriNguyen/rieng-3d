import type { NgonNgu } from "@/domain/ngon-ngu";
import { chuTheo } from "@/shared/config/chu-theo";

/** Bảng nhựa: màn hẹp thì mỗi loại thành một khối, màn rộng mới thành bảng. */
export function BangNhua({ nn }: { nn: NgonNgu }) {
  const { nhuaCot: cot, nhuaBang: bang } = chuTheo(nn).trangChu;
  return (
    <table className="bang-nhua w-full border-collapse">
      <thead>
        <tr>
          {cot.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {bang.map(([loai, ...o]) => (
          <tr key={loai}>
            <th scope="row">{loai}</th>
            {o.map((x, i) => (
              <td key={cot[i + 1]} data-cot={cot[i + 1]}>
                {x}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
