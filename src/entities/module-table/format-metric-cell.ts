import type {
  ReportTableValue,
  ReportTableValueCalculationKind,
} from "@/shared/reporting/table-config";
import { getMetricCellPresentation } from "./format-metric-value";

export function formatMetricCell(
  value: ReportTableValue | undefined,
  calculationKind?: ReportTableValueCalculationKind,
) {
  const presentation = getMetricCellPresentation(value, calculationKind);

  if (!presentation.decoration) {
    return presentation.displayValue;
  }

  const element = document.createElement("span");
  element.style.alignItems = "center";
  element.style.display = "flex";
  element.style.gap = "4px";
  element.style.justifyContent = "space-between";
  element.style.width = "100%";

  const symbol = document.createElement("span");
  symbol.ariaLabel = presentation.decoration.title;
  symbol.title = presentation.decoration.title;
  symbol.style.color = presentation.decoration.style.color;
  symbol.style.fontSize = presentation.decoration.style.fontSize;
  symbol.style.fontWeight = presentation.decoration.style.fontWeight;
  symbol.style.lineHeight = "1";
  symbol.textContent = presentation.decoration.symbol;

  const formattedValue = document.createElement("span");
  formattedValue.textContent = presentation.displayValue;

  element.append(symbol, formattedValue);
  return element;
}
