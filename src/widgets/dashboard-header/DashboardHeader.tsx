import { useLayoutEffect, useRef, type ReactNode } from "react";
import { BarChart3, Milk, Table2 } from "lucide-react";

type DashboardHeaderProps = {
  children: ReactNode;
  onHeightChange?: (height: number) => void;
};

export function DashboardHeader({
  children,
  onHeightChange,
}: DashboardHeaderProps) {
  const headerRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const headerElement = headerRef.current;

    if (!headerElement) {
      return undefined;
    }

    function updateHeaderHeight(nextHeight: number) {
      onHeightChange?.(nextHeight);
    }

    updateHeaderHeight(headerElement.getBoundingClientRect().height);

    if (typeof ResizeObserver === "undefined") {
      return undefined;
    }

    const resizeObserver = new ResizeObserver((entries) => {
      const headerEntry = entries[0];

      if (!headerEntry) {
        return;
      }

      updateHeaderHeight(
        headerEntry.contentRect.height ||
          headerElement.getBoundingClientRect().height,
      );
    });

    resizeObserver.observe(headerElement);

    return () => {
      resizeObserver.disconnect();
    };
  }, [onHeightChange]);

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-40 border-b border-slate-200 bg-white/95 shadow-sm shadow-slate-950/5 backdrop-blur-xl"
    >
      <div className="flex flex-col gap-3 px-5 py-3 xl:px-8">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-4">
            <div className="grid size-16 place-items-center rounded-2xl bg-emerald-50 text-emerald-800 ring-1 ring-emerald-900/10">
              <Milk className="size-9" />
            </div>
            <div>
              <h1 className="font-['Trebuchet_MS'] text-2xl font-bold leading-tight text-slate-950 md:text-[1.7rem]">
                Аналитика МТК
              </h1>
              <p className="text-sm font-medium text-slate-500">
                Управление молочной фермой
              </p>
            </div>
          </div>

          {children}
        </div>

        <nav
          aria-label="Разделы dashboard"
          className="-mx-5 flex border-t border-slate-100 xl:-mx-8"
        >
          <button
            type="button"
            className="inline-flex min-w-52 cursor-pointer items-center justify-center gap-2 border-b-2 border-emerald-700 px-6 py-3 text-sm font-bold text-emerald-700"
          >
            <Table2 className="size-4" />
            Таблицы
          </button>
          <button
            type="button"
            className="inline-flex min-w-52 cursor-pointer items-center justify-center gap-2 border-b-2 border-transparent border-l border-slate-100 px-6 py-3 text-sm font-semibold text-slate-500"
          >
            <BarChart3 className="size-4" />
            Аналитика
          </button>
        </nav>
      </div>
    </header>
  );
}
