import { Check, ChevronDown, Tractor } from "lucide-react";
import type { SelectableFarmName } from "@/features/dashboard-filters/types";
import { cn } from "@/shared/lib/class-names";

export type FarmSelectProps = {
  value: SelectableFarmName;
  farms: readonly SelectableFarmName[];
  isOpen: boolean;
  onToggle: () => void;
  onChange: (farm: SelectableFarmName) => void;
};

export function FarmSelect({ value, farms, isOpen, onToggle, onChange }: FarmSelectProps) {
  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={onToggle}
        className="inline-flex h-12 w-full min-w-[11rem] cursor-pointer items-center justify-between gap-3 rounded-xl border border-sky-900/20 bg-white px-4 text-left text-sm font-semibold text-slate-900 shadow-sm transition hover:border-sky-700/50 hover:bg-sky-50/40 lg:w-auto"
      >
        <span className="inline-flex items-center gap-2">
          <Tractor className="size-4 text-sky-700" />
          <span className="text-slate-500">Ферма</span>
        </span>
        <span className="max-w-[7rem] truncate">{value}</span>
        <ChevronDown
          className={cn(
            "size-4 text-slate-500 transition-transform",
            isOpen ? "rotate-180" : undefined,
          )}
        />
      </button>

      {isOpen ? (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-2xl shadow-slate-950/10"
        >
          {farms.map((farmOption) => (
            <button
              key={farmOption}
              type="button"
              role="menuitemradio"
              aria-checked={value === farmOption}
              onClick={() => onChange(farmOption)}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-700 transition hover:bg-sky-50",
                value === farmOption ? "bg-sky-50 text-sky-800" : undefined,
              )}
            >
              {farmOption}
              {value === farmOption ? <Check className="size-4" /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
