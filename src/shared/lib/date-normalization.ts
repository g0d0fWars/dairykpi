import { format, isValid, parseISO } from "date-fns";

export function normalizeApiDate(value: string) {
  const normalizedValue = value.trim();
  const isoDateMatch = normalizedValue.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (isoDateMatch) {
    return `${isoDateMatch[1]}-${isoDateMatch[2]}-${isoDateMatch[3]}`;
  }

  const dotDateMatch = normalizedValue.match(/^(\d{2})\.(\d{2})\.(\d{4})/);

  if (dotDateMatch) {
    return `${dotDateMatch[3]}-${dotDateMatch[2]}-${dotDateMatch[1]}`;
  }

  const parsedDate = parseISO(normalizedValue);

  if (isValid(parsedDate)) {
    return format(parsedDate, "yyyy-MM-dd");
  }

  const fallbackDate = new Date(normalizedValue);

  if (isValid(fallbackDate)) {
    return format(fallbackDate, "yyyy-MM-dd");
  }

  return normalizedValue;
}
