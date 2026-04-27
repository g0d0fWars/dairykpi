import { useId, useState, type ReactNode } from "react";
import { ChevronDown, LineChart } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { cn } from "@/shared/lib/class-names";

type DashboardSectionCardProps = {
  title: string;
  chart?: ReactNode;
  table: ReactNode;
  error?: string | null;
  actions?: ReactNode;
  emptyAside?: ReactNode;
};

const PANEL_ID_BY_TITLE: Record<string, string> = {
  "Поголовье": "herd-trend-chart-panel",
  "Здоровье стада": "health-trend-chart-panel",
  "Падеж / Реализация КРС": "culling-trend-chart-panel",
  "Репродукция стада": "reproduction-trend-chart-panel",
};

function getChartPanelId(title: string, fallbackId: string) {
  return PANEL_ID_BY_TITLE[title] ?? `dashboard-section-chart-panel-${fallbackId.replace(/:/g, "-")}`;
}

export function DashboardSectionCard({
  title,
  chart,
  table,
  error,
  actions,
  emptyAside,
}: DashboardSectionCardProps) {
  const generatedId = useId();
  const chartPanelId = getChartPanelId(title, generatedId);
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasOpenedChart, setHasOpenedChart] = useState(false);
  const hasChart = Boolean(chart);

  function handleToggleChart() {
    setIsExpanded((value) => {
      const nextValue = !value;

      if (nextValue) {
        setHasOpenedChart(true);
      }

      return nextValue;
    });
  }

  return (
    <Card className="overflow-hidden rounded-2xl border-slate-200 bg-white shadow-sm shadow-slate-950/5">
      <CardHeader className="gap-3 border-b border-slate-100 bg-white px-5 py-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="font-['Trebuchet_MS'] text-xl font-bold text-slate-950">{title}</h2>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {actions}

          {hasChart ? (
            <Button
              variant="outline"
              onClick={handleToggleChart}
              aria-expanded={isExpanded}
              aria-controls={chartPanelId}
              className="group h-9 gap-2 rounded-lg border-emerald-700/25 px-3 text-xs font-bold text-emerald-700 transition-all duration-300 hover:bg-emerald-50"
            >
              <LineChart className="size-4 transition-transform duration-300 group-hover:scale-110" />
              {isExpanded ? "Скрыть график" : "График"}
              <ChevronDown
                className={cn(
                  "size-4 transition-transform duration-300",
                  isExpanded ? "rotate-180" : "rotate-0",
                )}
              />
            </Button>
          ) : null}
        </div>
      </CardHeader>

      <CardContent
        className={cn(
          "px-3 py-3 md:px-4",
          emptyAside ? "grid gap-4 lg:grid-cols-[1.2fr_1fr]" : "space-y-6",
        )}
      >
        {error ? (
          <div
            className={cn(
              "rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800",
              emptyAside ? "lg:col-span-2" : undefined,
            )}
          >
            {error}
          </div>
        ) : null}

        {hasChart ? (
          <div className={cn(emptyAside ? "space-y-6" : undefined)}>
            <div
              id={chartPanelId}
              aria-hidden={!isExpanded}
              data-state={isExpanded ? "open" : "closed"}
              className={cn(
                "overflow-hidden transition-[max-height,opacity] duration-500 ease-out motion-reduce:transition-none",
                isExpanded ? "max-h-[520px] opacity-100" : "pointer-events-none max-h-0 opacity-0",
              )}
            >
              <div
                className={cn(
                  "pb-2 transition-transform duration-500 ease-out motion-reduce:transition-none",
                  isExpanded ? "translate-y-0" : "-translate-y-4",
                )}
              >
                {hasOpenedChart ? chart : null}
              </div>
            </div>

            {table}
          </div>
        ) : (
          table
        )}

        {emptyAside}
      </CardContent>
    </Card>
  );
}
