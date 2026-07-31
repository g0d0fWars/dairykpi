import { normalizeEditableNumber, roundEditableMetric } from "./editable-value";
import type { TabulatorEditedCellComponent } from "./tabulator-types";

export function recalculateRollingEditableValues(
  cell: TabulatorEditedCellComponent,
  editedColumnId: string,
  valueColumnIds: readonly string[],
) {
  const row = cell.getRow();
  const data = row.getData();
  const editedColumnIndex = valueColumnIds.indexOf(editedColumnId);

  if (!data.__areValuesEditable || editedColumnIndex === -1 || !data.__rollingValueDependencies) {
    return;
  }

  let previousValue = normalizeEditableNumber(data[editedColumnId]);
  let previousColumnId = editedColumnId;
  const updates: Record<string, number | null> = {};

  for (const columnId of valueColumnIds.slice(editedColumnIndex + 1)) {
    const dependency = data.__rollingValueDependencies[columnId];

    if (!dependency || dependency.previousColumnId !== previousColumnId) {
      break;
    }

    if (previousValue == null || dependency.addend == null || dependency.subtrahend == null) {
      updates[columnId] = null;
      previousValue = null;
      previousColumnId = columnId;
      continue;
    }

    const nextValue = roundEditableMetric(
      previousValue + dependency.addend - dependency.subtrahend,
    );
    updates[columnId] = nextValue;
    previousValue = nextValue;
    previousColumnId = columnId;
  }

  if (Object.keys(updates).length > 0) {
    row.update(updates);
  }
}
