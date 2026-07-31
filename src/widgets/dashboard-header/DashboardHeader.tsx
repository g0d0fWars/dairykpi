import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Home, Milk } from "lucide-react";

type DashboardHeaderProps = {
  children: ReactNode;
  moduleNavigation?: ReactNode;
  onHeightChange?: (height: number) => void;
};

export function DashboardHeader({
  children,
  moduleNavigation,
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
        headerEntry.contentRect.height || headerElement.getBoundingClientRect().height,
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
      className="sticky inset-x-0 top-0 z-40 border-b border-slate-200 bg-white/95 shadow-sm shadow-slate-950/5 backdrop-blur-xl"
    >
      <div className="mx-auto flex w-full max-w-480 flex-col gap-2 px-4 py-2 md:px-6 lg:px-8">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex min-w-0 shrink-0 flex-wrap items-center gap-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-sky-50 text-sky-800 ring-1 ring-sky-900/10">
              <Milk className="size-6" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate font-['Trebuchet_MS'] text-xl font-bold leading-tight text-slate-950 md:text-2xl">
                Аналитика МТК
              </h1>
              <p className="truncate text-xs font-medium text-slate-500 md:text-sm">
                Управление молочной фермой
              </p>
            </div>
            <a
              href="/hub"
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-800 shadow-sm transition hover:border-sky-700/30 hover:bg-sky-50/50 sm:h-12 sm:px-5"
            >
              <Home className="size-4" />
              Главная
            </a>
          </div>

          {children}
        </div>

        {moduleNavigation}
      </div>
    </header>
  );
}
