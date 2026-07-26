export const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function formatList(items: string[]): string {
  if (items.length === 0) {
    return "No equipment";
  }

  return items.join(", ");
}

export function formatWeekdays(days: number[]): string {
  if (days.length === 0) {
    return "Not scheduled";
  }

  return days
    .slice()
    .sort((left, right) => left - right)
    .map((day) => weekdayLabels[day] ?? String(day))
    .join(", ");
}

export function titleCase(value: string): string {
  return value
    .replaceAll("_", " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}

export function getTodayWeekday(): number {
  return new Date().getDay();
}
