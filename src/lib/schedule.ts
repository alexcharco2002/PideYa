import type { Store, StoreSchedule } from "@/types/database";

export const DAYS_OF_WEEK = [
  { value: 1, short: "Lun" },
  { value: 2, short: "Mar" },
  { value: 3, short: "Mié" },
  { value: 4, short: "Jue" },
  { value: 5, short: "Vie" },
  { value: 6, short: "Sáb" },
  { value: 0, short: "Dom" },
] as const;

export const STORE_TIMEZONES = [
  { value: "America/Bogota", label: "Colombia / Ecuador / Perú (UTC-5)" },
  { value: "America/Mexico_City", label: "México Centro (UTC-6)" },
  { value: "America/Santiago", label: "Chile (UTC-4 / -3)" },
  { value: "America/Argentina/Buenos_Aires", label: "Argentina (UTC-3)" },
  { value: "America/Caracas", label: "Venezuela (UTC-4)" },
  { value: "America/New_York", label: "EE.UU. Este (UTC-5 / -4)" },
  { value: "Europe/Madrid", label: "España (UTC+1 / +2)" },
] as const;

export const DEFAULT_SCHEDULE: StoreSchedule = {
  mode: "always_open",
  timezone: "America/Bogota",
  days: [1, 2, 3, 4, 5, 6],
  openTime: "09:00",
  closeTime: "19:00",
};

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function validateSchedule(schedule: StoreSchedule): {
  valid: boolean;
  error?: string;
} {
  if (schedule.mode === "always_open") {
    return { valid: true };
  }

  if (!schedule.days || schedule.days.length === 0) {
    return {
      valid: false,
      error: "Selecciona al menos un día de atención.",
    };
  }

  if (
    !TIME_REGEX.test(schedule.openTime) ||
    !TIME_REGEX.test(schedule.closeTime)
  ) {
    return {
      valid: false,
      error: "Ingresa horas válidas en formato 24h (ej. 09:00 y 19:00).",
    };
  }

  if (schedule.openTime >= schedule.closeTime) {
    return {
      valid: false,
      error: "La hora de cierre debe ser posterior a la hora de apertura.",
    };
  }

  return { valid: true };
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export function isStoreCurrentlyOpen(
  store: Pick<Store, "is_open" | "schedule">,
  now: Date = new Date()
): boolean {
  if (!store.is_open) return false;
  if (!store.schedule) return true;
  if (store.schedule.mode === "always_open") return true;

  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: store.schedule.timezone || "America/Bogota",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(now);

    const weekdayStr = parts.find((p) => p.type === "weekday")?.value ?? "";
    const hourStr = parts.find((p) => p.type === "hour")?.value ?? "00";
    const minuteStr = parts.find((p) => p.type === "minute")?.value ?? "00";

    const currentDay = WEEKDAY_MAP[weekdayStr];
    if (currentDay === undefined) return true;

    if (!store.schedule.days.includes(currentDay)) {
      return false;
    }

    const normalizedHour = hourStr === "24" ? "00" : hourStr;
    const currentTime = `${normalizedHour}:${minuteStr}`;

    return (
      currentTime >= store.schedule.openTime &&
      currentTime < store.schedule.closeTime
    );
  } catch {
    return store.is_open;
  }
}

export function formatScheduleSummary(
  schedule: StoreSchedule | null | undefined,
  fallback?: string | null
): string | null {
  if (!schedule) {
    return fallback ?? null;
  }

  if (schedule.mode === "always_open") {
    return "Abierto 24 horas • Todos los días";
  }

  const orderedLabels = DAYS_OF_WEEK.filter((d) =>
    schedule.days.includes(d.value)
  ).map((d) => d.short);

  const daysText =
    orderedLabels.length === 7
      ? "Todos los días"
      : orderedLabels.join(", ");

  return `${daysText} • ${schedule.openTime} - ${schedule.closeTime}`;
}
