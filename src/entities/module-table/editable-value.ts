import type { ReportTableConfig } from "@/shared/reporting/table-config";
import type {
  TabulatorCellComponent,
  TabulatorEditedCellComponent,
  TabulatorEditorCancel,
  TabulatorEditorSuccess,
} from "./tabulator-types";

function integerValue(value: string) {
  return value.replace(/\D/g, "");
}

function getIntegerInputValue(value: string) {
  const normalizedValue = integerValue(value);

  if (normalizedValue === "") {
    return null;
  }

  const parsedValue = Number(normalizedValue);

  return Number.isFinite(parsedValue) ? roundEditableMetric(parsedValue) : null;
}

export function integerNumberEditor(
  cell: TabulatorCellComponent,
  onRendered: (callback: () => void) => void,
  success: TabulatorEditorSuccess,
  cancel: TabulatorEditorCancel,
) {
  const input = document.createElement("input");
  const currentValue = cell.getValue();

  input.type = "text";
  input.inputMode = "numeric";
  input.pattern = "[0-9]*";
  input.autocomplete = "off";
  input.className = "report-table-number-editor";
  input.value = currentValue == null ? "" : integerValue(String(currentValue));

  onRendered(() => {
    input.focus();
    input.select();
  });

  input.addEventListener("beforeinput", (event) => {
    if (event.data && !/^\d+$/.test(event.data)) {
      event.preventDefault();
    }
  });
  input.addEventListener("input", () => {
    input.value = integerValue(input.value);
  });
  input.addEventListener("paste", (event) => {
    event.preventDefault();
    const pastedValue = event.clipboardData?.getData("text") ?? "";
    input.value = integerValue(pastedValue);
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      success(getIntegerInputValue(input.value));
    }

    if (event.key === "Escape") {
      cancel();
    }
  });
  input.addEventListener("blur", () => {
    success(getIntegerInputValue(input.value));
  });

  return input;
}

export function isEditableValueCell(cell: TabulatorCellComponent) {
  return cell.getData().__areValuesEditable;
}

export function normalizeEditableNumber(value: unknown) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? roundEditableMetric(value) : null;
  }

  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }

  const parsedValue = Number(value);

  return Number.isFinite(parsedValue) ? roundEditableMetric(parsedValue) : null;
}

export function roundEditableMetric(value: number) {
  return Math.round(value);
}

export async function commitEditableValue(
  config: ReportTableConfig,
  cell: TabulatorEditedCellComponent,
  columnId: string,
) {
  const row = cell.getRow();
  const data = row.getData();
  const metadata = data.__editableValueMetadata?.[columnId];
  const onEditableValueCommit = config.editableValue?.onCommit;
  const value = normalizeEditableNumber(data[columnId]);

  if (!metadata || !onEditableValueCommit) {
    return;
  }

  const nextMetadata = await onEditableValueCommit({
    ...metadata,
    columnId,
    value,
  });
  const committedMetadata = nextMetadata ?? metadata;

  if (nextMetadata) {
    row.update({
      __editableValueMetadata: {
        ...data.__editableValueMetadata,
        [columnId]: nextMetadata,
      },
    });
  }

  config.editableValue?.onCommitted?.({
    ...committedMetadata,
    columnId,
    value,
  });
}
