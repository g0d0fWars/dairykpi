import { normalizeApiDate } from "@/shared/lib/date-normalization";

export function buildDateRecordMap<TRecord>(
  records: readonly TRecord[],
  getDate: (record: TRecord) => string,
) {
  return new Map(
    records.map((record) => [normalizeApiDate(getDate(record)), record]),
  );
}
