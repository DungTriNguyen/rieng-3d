import type { HoiDap as Muc } from "@/domain/dieu-khoan";

export function HoiDap({ ds }: { ds: Pick<Muc, "hoi" | "dap">[] }) {
  return (
    <div className="border-t border-ke">
      {ds.map((m) => (
        <details key={m.hoi} className="gap-mo">
          <summary>{m.hoi}</summary>
          <p>{m.dap}</p>
        </details>
      ))}
    </div>
  );
}
