export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatMinutes(minutes: number): string {
  return `${minutes} min`;
}
