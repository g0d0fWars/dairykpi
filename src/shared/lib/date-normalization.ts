import { format } from "date-fns";

export function normalizeApiDate(value: string) {
  return format(new Date(value), "yyyy-MM-dd");
}
