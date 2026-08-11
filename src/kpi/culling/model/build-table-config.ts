import type { QueryClient } from "@tanstack/react-query";
import type { AuthPermissions } from "@/shared/auth/use-current-user";
import type { ReportTableConfig, RowTone } from "@/shared/reporting/table-config";
import { createDateMetricTableConfig } from "@/shared/reporting/date-metric-table-config";
import { saveBullsForSaleBalanceAmount } from "../api/fetch-records";
import type { CullingDashboardModel, CullingRowVariant } from "./types";

type CullingTableConfigBuildContext = {
  queryClient: QueryClient;
  permissions: AuthPermissions;
};

const CULLING_QUERY_SCOPE = "culling";
const PERIOD_TOTAL_COLUMN_ID = "period_total";

function toRowTone(variant: CullingRowVariant): RowTone {
  if (variant === "section") {
    return "section";
  }

  if (variant === "emphasis") {
    return "emphasis";
  }

  if (variant === "highlight") {
    return "highlight";
  }

  return "default";
}

function invalidateCullingDashboardCache(queryClient: QueryClient, farm: string) {
  void queryClient.invalidateQueries({
    predicate(query) {
      const [scope, queryFarm] = query.queryKey;

      return scope === CULLING_QUERY_SCOPE && queryFarm === farm;
    },
  });
}

export function buildCullingTableConfig(
  model: CullingDashboardModel,
  context?: CullingTableConfigBuildContext,
): ReportTableConfig {
  const canEditBullsForSaleBalance = Boolean(context?.permissions.canEditBullsForSaleBalance);

  const config = createDateMetricTableConfig({
    tableId: `dairy-culling-${model.farm}`,
    loadingCopy: "Загружаем данные Падежа / Реализации КРС...",
    emptyTitle: model.emptyTitle,
    emptyDescription: "Секция готова, но по выбранному МТК или диапазону в API пока нет записей.",
    indentSize: 24,
    hasData: model.hasData,
    dateColumns: model.dateColumns,
    rows: model.rows.map((row) => ({
      id: row.key,
      label: row.label,
      unit: row.unit,
      level: row.level,
      tone: toRowTone(row.variant),
      areValuesEditable: row.key === "bulls_for_sale_balance" && canEditBullsForSaleBalance,
      editableValueMetadata: row.editableValueMetadata,
      rollingValueDependencies: row.rollingValueDependencies,
      valueCalculationKinds: {
        [PERIOD_TOTAL_COLUMN_ID]: row.key === "bulls_for_sale_balance" ? "average" : "sum",
      },
      values: {
        ...row.values,
        [PERIOD_TOTAL_COLUMN_ID]: row.periodTotal ?? null,
      },
    })),
    editableValue: {
      kind: "integer",
      errorMessage: "Не удалось сохранить остаток бычков к реализации.",
      async onCommit(input) {
        const result = await saveBullsForSaleBalanceAmount({
          id: input.id,
          date: input.columnId,
          farm: model.farm,
          amount: input.value,
        });

        return {
          id: result.id,
        };
      },
      onCommitted() {
        if (!context?.queryClient) {
          return;
        }

        invalidateCullingDashboardCache(context.queryClient, model.farm);
      },
      onError({ error, message }) {
        console.error(error);
        window.alert(message);
      },
    },
  });

  return {
    ...config,
    columns: [
      ...config.columns,
      {
        id: PERIOD_TOTAL_COLUMN_ID,
        title: "Итого за период",
        kind: "value",
        align: "right",
        widthPolicy: "summary",
      },
    ],
  };
}
