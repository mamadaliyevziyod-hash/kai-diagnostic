interface PriorityItem {
  label: string;
  impact: number;
  effort: number;
}

export function PriorityMatrix({ items }: { items: PriorityItem[] }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-7">
      <span className="font-mono-data text-[12px] font-medium uppercase tracking-widest text-electric">
        Ustuvorlik matritsasi
      </span>
      <h3 className="mt-2 font-display text-[19px] font-bold text-ink">Ta'sir va murakkablik</h3>

      <div className="relative mt-8 aspect-[4/3] w-full">
        {/* quadrant backgrounds */}
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 overflow-hidden rounded-xl border border-line-soft">
          <div className="border-b border-r border-line-soft bg-signal-success-soft/40" />
          <div className="border-b border-line-soft bg-surface-alt" />
          <div className="border-r border-line-soft bg-surface-alt" />
          <div className="bg-signal-danger-soft/30" />
        </div>

        {/* quadrant labels */}
        <span className="absolute left-3 top-2.5 font-body text-[11px] font-semibold uppercase tracking-wide text-signal-success">
          Tezkor g'alaba
        </span>
        <span className="absolute right-3 top-2.5 font-body text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
          Katta loyiha
        </span>
        <span className="absolute bottom-2.5 left-3 font-body text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
          Kichik yaxshilanish
        </span>
        <span className="absolute bottom-2.5 right-3 font-body text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
          Qayta ko'rish
        </span>

        {/* plotted items */}
        {items.map((item) => (
          <div
            key={item.label}
            className="group absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${item.effort}%`, top: `${100 - item.impact}%` }}
          >
            <div className="h-3 w-3 rounded-full border-2 border-deepblue bg-electric shadow-[0_0_0_4px_rgba(36,81,255,0.12)]" />
            <div className="pointer-events-none absolute bottom-5 left-1/2 z-10 w-max max-w-[160px] -translate-x-1/2 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-center opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
              <span className="font-body text-[11.5px] font-medium leading-snug text-ink">
                {item.label}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between font-body text-[11.5px] text-ink-faint">
        <span>← Kam murakkab</span>
        <span>Ko'p murakkab →</span>
      </div>
    </div>
  );
}
