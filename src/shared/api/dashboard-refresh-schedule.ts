const MOSCOW_UTC_OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const REFRESH_MINUTE_MS = 15 * 60 * 1000;

const DASHBOARD_REFRESH_HOURS = Array.from({ length: 10 }, (_, index) => index + 9);

function getMoscowDayStartMs(nowMs: number) {
  const moscowNow = new Date(nowMs + MOSCOW_UTC_OFFSET_MS);

  return (
    Date.UTC(moscowNow.getUTCFullYear(), moscowNow.getUTCMonth(), moscowNow.getUTCDate()) -
    MOSCOW_UTC_OFFSET_MS
  );
}

function getRefreshSlotsForDay(dayStartMs: number) {
  return DASHBOARD_REFRESH_HOURS.map(
    (hour) => dayStartMs + hour * 60 * 60 * 1000 + REFRESH_MINUTE_MS,
  );
}

export function getLatestDashboardRefreshSlot(nowMs: number) {
  const dayStartMs = getMoscowDayStartMs(nowMs);
  const slots = getRefreshSlotsForDay(dayStartMs);

  for (let index = slots.length - 1; index >= 0; index -= 1) {
    const slot = slots[index];

    if (slot != null && slot <= nowMs) {
      return slot;
    }
  }

  return getRefreshSlotsForDay(dayStartMs - DAY_MS)[DASHBOARD_REFRESH_HOURS.length - 1] as number;
}

export function getNextDashboardRefreshSlot(nowMs: number) {
  const dayStartMs = getMoscowDayStartMs(nowMs);
  const slots = getRefreshSlotsForDay(dayStartMs);

  for (const slot of slots) {
    if (slot > nowMs) {
      return slot;
    }
  }

  return getRefreshSlotsForDay(dayStartMs + DAY_MS)[0] as number;
}

export function getDueDashboardRefreshSlot(lastHandledSlotMs: number, nowMs: number) {
  const latestSlotMs = getLatestDashboardRefreshSlot(nowMs);

  return latestSlotMs > lastHandledSlotMs ? latestSlotMs : null;
}
