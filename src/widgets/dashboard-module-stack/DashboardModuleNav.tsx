import { CircleDashed, Table2 } from "lucide-react";
import { cn } from "@/shared/lib/class-names";
import type { DashboardModuleCardDefinition } from "./module-card-definition";
import { getDashboardModuleAnchorHref } from "./module-anchor";

type DashboardModuleNavProps = {
  modules: readonly DashboardModuleCardDefinition[];
};

export function DashboardModuleNav({ modules }: DashboardModuleNavProps) {
  return (
    <nav
      aria-label="KPI navigation"
      className="-mx-4 flex gap-2 overflow-x-auto border-t border-slate-100 px-4 pt-2 md:mx-0 md:px-0"
    >
      {modules.map((module) => {
        const isPlaceholder = module.availability === "placeholder";

        return (
          <a
            key={module.id}
            href={getDashboardModuleAnchorHref(module.id)}
            className={cn(
              "inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border px-3 text-sm font-bold transition",
              isPlaceholder
                ? "border-slate-200 bg-slate-50 text-slate-500"
                : "border-sky-900/15 bg-white text-slate-800 hover:border-sky-700/35 hover:bg-sky-50",
            )}
          >
            {isPlaceholder ? (
              <CircleDashed className="size-4" />
            ) : (
              <Table2 className="size-4 text-sky-700" />
            )}
            <span>{module.title}</span>
            {isPlaceholder ? (
              <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-normal text-slate-600">
                Soon
              </span>
            ) : null}
          </a>
        );
      })}
    </nav>
  );
}
