import { CardDescription } from "@/components/ui/Card";
import type { ReportTableConfig } from "@/shared/reporting/table-config";

type TableStatusProps = {
  config: ReportTableConfig;
  isLoading: boolean;
};

export function TableStatus({ config, isLoading }: TableStatusProps) {
  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
        {config.loadingCopy}
      </div>
    );
  }

  if (config.rows.length === 0) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-900">
        <p className="font-medium">{config.emptyTitle ?? "Нет данных"}</p>
        {config.emptyDescription ? (
          <CardDescription className="mt-1 text-amber-900/80">
            {config.emptyDescription}
          </CardDescription>
        ) : null}
      </div>
    );
  }

  return null;
}
