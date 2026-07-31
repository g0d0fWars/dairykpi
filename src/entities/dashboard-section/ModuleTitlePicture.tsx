import {
  BadgeRussianRuble,
  FileSpreadsheet,
  Milk,
  Scale,
  Stethoscope,
  Table2,
  Truck,
  VenusAndMars,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/shared/lib/class-names";
import type {
  DashboardModuleDisplayConfig,
  DashboardModuleVisualKey,
} from "@/shared/reporting/module-definition";

type ModuleVisual = {
  Icon: LucideIcon;
  tileClassName: string;
  accentClassName: string;
};

const MODULE_TILE_CLASS_NAME = "bg-sky-50 text-sky-800 ring-sky-900/10";
const MODULE_ACCENT_CLASS_NAME = "bg-sky-500";

const FALLBACK_MODULE_VISUAL: ModuleVisual = {
  Icon: Table2,
  tileClassName: MODULE_TILE_CLASS_NAME,
  accentClassName: MODULE_ACCENT_CLASS_NAME,
};

const MODULE_VISUALS: Record<DashboardModuleVisualKey, ModuleVisual> = {
  herd: {
    Icon: Warehouse,
    tileClassName: MODULE_TILE_CLASS_NAME,
    accentClassName: MODULE_ACCENT_CLASS_NAME,
  },
  "milk-yield-one-c": {
    Icon: FileSpreadsheet,
    tileClassName: MODULE_TILE_CLASS_NAME,
    accentClassName: MODULE_ACCENT_CLASS_NAME,
  },
  "milk-yield": {
    Icon: Milk,
    tileClassName: MODULE_TILE_CLASS_NAME,
    accentClassName: MODULE_ACCENT_CLASS_NAME,
  },
  "milk-sales": {
    Icon: BadgeRussianRuble,
    tileClassName: MODULE_TILE_CLASS_NAME,
    accentClassName: MODULE_ACCENT_CLASS_NAME,
  },
  reproduction: {
    Icon: VenusAndMars,
    tileClassName: MODULE_TILE_CLASS_NAME,
    accentClassName: MODULE_ACCENT_CLASS_NAME,
  },
  culling: {
    Icon: Scale,
    tileClassName: MODULE_TILE_CLASS_NAME,
    accentClassName: MODULE_ACCENT_CLASS_NAME,
  },
  health: {
    Icon: Stethoscope,
    tileClassName: MODULE_TILE_CLASS_NAME,
    accentClassName: MODULE_ACCENT_CLASS_NAME,
  },
  transfer: {
    Icon: Truck,
    tileClassName: MODULE_TILE_CLASS_NAME,
    accentClassName: MODULE_ACCENT_CLASS_NAME,
  },
};

function isDashboardModuleVisualKey(value: string): value is DashboardModuleVisualKey {
  return value in MODULE_VISUALS;
}

function getModuleVisual(visualKey: string | undefined) {
  if (!visualKey) {
    return FALLBACK_MODULE_VISUAL;
  }

  return isDashboardModuleVisualKey(visualKey) ? MODULE_VISUALS[visualKey] : FALLBACK_MODULE_VISUAL;
}

export function ModuleTitlePicture({
  moduleId,
  display,
  title,
}: {
  moduleId?: string;
  display?: DashboardModuleDisplayConfig;
  title: string;
}) {
  const visual = getModuleVisual(display?.visualKey ?? moduleId);
  const Icon = visual.Icon;

  return (
    <span
      role="img"
      aria-label={`Иконка таблицы ${title}`}
      className={cn(
        "relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl ring-1 transition-transform duration-300 ease-out motion-reduce:transition-none group-hover/section:-translate-y-0.5 group-hover/section:scale-105",
        visual.tileClassName,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute inset-1 rounded-lg bg-white/45 opacity-0 transition-opacity duration-300 motion-reduce:transition-none group-hover/section:opacity-100"
      />
      <Icon
        aria-hidden="true"
        className="relative size-5 transition-transform duration-300 ease-out motion-reduce:transition-none group-hover/section:scale-110"
      />
      <span
        aria-hidden="true"
        className={cn(
          "absolute bottom-1 right-1 size-2 rounded-full ring-2 ring-white transition-transform duration-300 ease-out motion-reduce:transition-none group-hover/section:scale-125",
          visual.accentClassName,
        )}
      />
    </span>
  );
}
