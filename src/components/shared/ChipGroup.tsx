import { Check } from "lucide-react";

interface ChipGroupProps {
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
  multi?: boolean;
}

export function ChipGroup({ options, value, onChange, multi = true }: ChipGroupProps) {
  const toggle = (opt: string) => {
    if (multi) {
      onChange(value.includes(opt) ? value.filter((v) => v !== opt) : [...value, opt]);
    } else {
      onChange([opt]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2.5">
      {options.map((opt) => {
        const active = value.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            onClick={() => toggle(opt)}
            className={`flex items-center gap-1.5 rounded-full border px-4 py-2 font-body text-[14px] font-medium transition-colors ${
              active
                ? "border-deepblue bg-deepblue text-white"
                : "border-line bg-surface text-ink-soft hover:border-ink-faint"
            }`}
          >
            {active && <Check className="h-3.5 w-3.5" />}
            {opt}
          </button>
        );
      })}
    </div>
  );
}
