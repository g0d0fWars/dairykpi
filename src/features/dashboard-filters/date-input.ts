import { format, parseISO } from "date-fns";

export function formatDisplayDate(value: string) {
  if (!value) {
    return "";
  }

  const parsedDate = parseISO(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return value;
  }

  return format(parsedDate, "dd.MM.yyyy");
}
