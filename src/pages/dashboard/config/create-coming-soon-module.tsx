import { Dot } from "lucide-react";
import type { DashboardPlaceholderModuleCardDefinition } from "@/widgets/dashboard-module-stack/module-card-definition";

type ComingSoonModuleInput = {
  id: string;
  title: string;
};

type ComingSoonCardProps = {
  title: string;
};

const placeholderRows = [
  "Таблица и структура секции готовы",
  "Интеграция API будет подключена в следующей итерации",
  "Формат и визуальный стиль уже согласованы с общим dashboard",
];

function ComingSoonCard({ title }: ComingSoonCardProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <div className="rounded-2xl border border-stone-200 bg-[#fffdf8] p-4">
        <div className="grid grid-cols-[1.4fr_120px_repeat(3,minmax(110px,1fr))] gap-2 rounded-xl bg-emerald-50/70 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-stone-600">
          <span>Показатели</span>
          <span>Ед.изм</span>
          <span>День 1</span>
          <span>День 2</span>
          <span>День 3</span>
        </div>

        <div className="space-y-2 pt-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={`${title}-${index}`}
              className="grid grid-cols-[1.4fr_120px_repeat(3,minmax(110px,1fr))] gap-2 rounded-xl border border-stone-200/80 px-3 py-3 text-sm text-stone-500"
            >
              <span>{title} показатель {index + 1}</span>
              <span>шт</span>
              <span>-</span>
              <span>-</span>
              <span>-</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">
          Статус секции
        </p>
        <div className="mt-4 space-y-3">
          {placeholderRows.map((row) => (
            <div key={row} className="flex items-start gap-2 text-sm text-stone-600">
              <Dot className="mt-0.5 size-5 text-emerald-700" />
              <span>{row}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function createComingSoonModule(
  input: ComingSoonModuleInput,
): DashboardPlaceholderModuleCardDefinition {
  return {
    ...input,
    availability: "placeholder",
    renderPlaceholder() {
      return <ComingSoonCard title={input.title} />;
    },
  };
}
