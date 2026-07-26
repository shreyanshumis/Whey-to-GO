export type CompletedDateSession = {
  completed_local_date: string | null;
};

export function parseDateInput(date: string): Date {
  return new Date(`${date}T00:00:00.000Z`);
}

export function toDateInput(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(dateInput: string, days: number): string {
  const date = parseDateInput(dateInput);
  date.setUTCDate(date.getUTCDate() + days);
  return toDateInput(date);
}

export function startOfWeek(dateInput: string): string {
  const date = parseDateInput(dateInput);
  const day = date.getUTCDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  date.setUTCDate(date.getUTCDate() + mondayOffset);
  return toDateInput(date);
}

export function getDistinctCompletedDates(sessions: CompletedDateSession[]): string[] {
  return Array.from(new Set(sessions.map((session) => session.completed_local_date).filter((date): date is string => Boolean(date)))).sort();
}

export function getCurrentStreak(activeDates: string[], todayInput: string): number {
  const completed = new Set(activeDates);
  let cursor = todayInput;

  if (!completed.has(cursor)) {
    cursor = addDays(cursor, -1);
  }

  let streak = 0;

  while (completed.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

export function getLongestStreak(activeDates: string[]): number {
  let longest = 0;
  let current = 0;
  let previousDate: string | null = null;

  for (const date of activeDates) {
    if (previousDate && addDays(previousDate, 1) === date) {
      current += 1;
    } else {
      current = 1;
    }

    longest = Math.max(longest, current);
    previousDate = date;
  }

  return longest;
}
