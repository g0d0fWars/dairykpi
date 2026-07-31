export type ApiListResponse<T> =
  | T[]
  | {
      value?: T[];
      Count?: number;
    };

export type ApiItemGuard<T> = (value: unknown) => value is T;
export type ApiRecord = Record<string, unknown>;
export type ApiRecordGuardFields = {
  numberFields?: readonly string[];
  stringFields?: readonly string[];
  nullableNumberFields?: readonly string[];
};

export function isApiRecord(value: unknown): value is ApiRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasNumberField(record: ApiRecord, field: string) {
  return typeof record[field] === "number";
}

function hasStringField(record: ApiRecord, field: string) {
  return typeof record[field] === "string";
}

function hasNullableNumberFields(record: ApiRecord, fields: readonly string[]) {
  return fields.every((field) => {
    const value = record[field];
    return value === null || typeof value === "number";
  });
}

export function createApiRecordGuard<T>({
  numberFields = [],
  stringFields = [],
  nullableNumberFields = [],
}: ApiRecordGuardFields): ApiItemGuard<T> {
  return (value: unknown): value is T =>
    isApiRecord(value) &&
    numberFields.every((field) => hasNumberField(value, field)) &&
    stringFields.every((field) => hasStringField(value, field)) &&
    hasNullableNumberFields(value, nullableNumberFields);
}

export function unwrapApiList<T>(response: unknown, isItem: ApiItemGuard<T>, context: string): T[] {
  const items = Array.isArray(response)
    ? response
    : isApiRecord(response)
      ? response.value
      : undefined;

  if (!Array.isArray(items)) {
    throw new Error(`${context} returned a non-list response`);
  }

  const invalidIndex = items.findIndex((item) => !isItem(item));

  if (invalidIndex >= 0) {
    throw new Error(`${context} returned an invalid item at index ${invalidIndex}`);
  }

  return items;
}
