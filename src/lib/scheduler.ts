import { addDays, addHours, addWeeks, formatISO, parseISO } from "date-fns";

export const computeNextRun = (
  cadence: string,
  referenceDate?: string | null,
) => {
  const base = referenceDate ? parseISO(referenceDate) : new Date();
  const normalized = cadence.toLowerCase();

  if (normalized.includes("hour")) {
    const hours = normalized.match(/\d+/)?.[0];
    return formatISO(addHours(base, hours ? Number(hours) : 1));
  }

  if (normalized.includes("week")) {
    const weeks = normalized.match(/\d+/)?.[0];
    return formatISO(addWeeks(base, weeks ? Number(weeks) : 1));
  }

  const days = normalized.match(/\d+/)?.[0];
  return formatISO(addDays(base, days ? Number(days) : 1));
};

export const computeScheduleWindow = (cadence: string) => {
  const now = new Date();
  const nextRun = computeNextRun(cadence);
  return {
    scheduled_for: nextRun,
    created_at: formatISO(now),
  };
};
