/** Hình chỉ cách gọi ba cạnh. Vẽ nét phẳng để chỉ chỗ đo, không phải ảnh món. */
export function HinhDo({ canh, chuThich }: { canh: { dai: string; rong: string; cao: string }; chuThich: string }) {
  return (
    <figure className="grid grid-cols-[152px_1fr] items-center gap-4">
      <svg viewBox="-8 0 198 116" aria-hidden="true" className="w-full" fill="none" stroke="currentColor">
        <g strokeWidth="2" strokeLinejoin="round" fill="var(--mau)">
          <path d="M48 36l26-24h76l-26 24z" fillOpacity=".15" />
          <path d="M124 36l26-24v52l-26 24z" fillOpacity=".45" />
          <path d="M48 36h76v52H48z" fillOpacity=".28" />
        </g>
        <g fill="currentColor" stroke="none" fontSize="15" fontWeight="600">
          <text x="86" y="108" textAnchor="middle">
            {canh.dai}
          </text>
          <text x="143" y="90">
            {canh.rong}
          </text>
          <text x="42" y="67" textAnchor="end">
            {canh.cao}
          </text>
        </g>
      </svg>
      <figcaption className="text-[.95rem] text-phu">{chuThich}</figcaption>
    </figure>
  );
}
