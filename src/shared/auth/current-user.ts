import { fetchJson } from "@/shared/api/fetch-json";

export type CurrentUserPartAccess = {
  access?: boolean;
  lvl?: number;
};

export type CurrentUser = {
  farm: string;
  group: string;
  part?: {
    agri?: CurrentUserPartAccess;
    dairy?: CurrentUserPartAccess;
  };
  status: boolean;
  user: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPartAccess(value: unknown): value is CurrentUserPartAccess {
  return (
    isRecord(value) &&
    (value.access === undefined || typeof value.access === "boolean") &&
    (value.lvl === undefined || typeof value.lvl === "number")
  );
}

function parseCurrentUser(value: unknown): CurrentUser | null {
  const first = Array.isArray(value) ? value[0] : null;

  if (!isRecord(first) || typeof first.user !== "string") {
    return null;
  }

  const part = isRecord(first.part) ? first.part : undefined;

  return {
    farm: typeof first.farm === "string" ? first.farm : "",
    group: typeof first.group === "string" ? first.group : "",
    part: part
      ? {
          agri: isPartAccess(part.agri) ? part.agri : undefined,
          dairy: isPartAccess(part.dairy) ? part.dairy : undefined,
        }
      : undefined,
    status: typeof first.status === "boolean" ? first.status : false,
    user: first.user,
  };
}

export async function fetchCurrentUser() {
  return parseCurrentUser(await fetchJson("/current_user"));
}

export function canEditBullsForSaleBalance(currentUser: CurrentUser | null | undefined) {
  return currentUser?.group.trim().toLowerCase() === "ac";
}
