import { format, parseISO } from "date-fns";
import type {
  ClipboardEvent,
  DragEvent,
  FormEvent,
  KeyboardEvent,
  MouseEvent,
} from "react";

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

export function preventDatePointerInput(event: MouseEvent<HTMLInputElement>) {
  event.preventDefault();
}

export function preventDateKeyboardInput(event: KeyboardEvent<HTMLInputElement>) {
  if (event.key === "Tab") {
    return;
  }

  event.preventDefault();
}

export function preventDateTextInput(event: FormEvent<HTMLInputElement>) {
  event.preventDefault();
}

export function preventDateTransferInput(
  event: ClipboardEvent<HTMLInputElement> | DragEvent<HTMLInputElement>,
) {
  event.preventDefault();
}
