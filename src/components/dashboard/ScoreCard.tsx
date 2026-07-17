import { ArrowUp, ArrowDown } from "lucide-react";

interface ScoreCardProps {
  label: string;
  current: number;
  previous: number;
  suffix?: string;
}

export function ScoreCard({ label, current, previous, suffix = "/ 100" }: ScoreCardProps) {
  const delta = current - previous;
  const positive = delta >= 0;

  return (
    <div className="rounded-2xl border border-line bg-surface p-7">
      <p className="font-body text-[13.5px] font-medium text-ink-soft">{label}</p>
      <div className="mt-3 flex items-end gap-3">
        <span className="font-mono-data text-[44px] font-semibold leading-none text-ink">
          {current}
        </span>
        <span className="mb-1.5 font-body text-[13px] text-ink-faint">{suffix}</span>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span
          className={`flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono-data text-[12.5px] font-medium ${
            positive ? "bg-signal-success-soft text-signal-success" : "bg-signal-danger-soft text-signal-danger"
          }`}
        >
          {positive ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
          {Math.abs(delta)}
        </span>
        <span className="font-body text-[12.5px] text-ink-faint">
          oldingi tahlildan ({previous})
        </span>
      </div>
    </div>
  );
}
