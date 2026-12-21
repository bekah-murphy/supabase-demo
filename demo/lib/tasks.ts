export type Task = {
  id: number;
  title: string;
  interval_months: number | null;
  next_due_on: string;
  last_completed_on: string | null;
};

export const TASK_COLUMNS =
  "id, title, interval_months, next_due_on, last_completed_on";

export const REPEAT_OPTIONS = [
  { value: "1", label: "Every month" },
  { value: "3", label: "Every 3 months" },
  { value: "6", label: "Every 6 months" },
  { value: "12", label: "Every year" },
  { value: "", label: "Just once" },
];

export const STARTER_TASKS = [
  { title: "Test safety alarms", interval_months: 1 },
  { title: "Change furnace filter", interval_months: 3 },
  { title: "Clean exterior vents", interval_months: 12 },
  { title: "Check propane tank", interval_months: 1 },
];

export function repeatLabel(months: number | null) {
  const option = REPEAT_OPTIONS.find((o) => o.value === String(months ?? ""));
  return option?.label ?? `Every ${months} months`;
}

// Dates are plain "YYYY-MM-DD" days, so all maths is done in UTC to avoid
// time zones and daylight saving shifting them.
export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

export function formatDay(day: string) {
  return new Date(day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function localToday() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function dueLabel(today: string, due: string) {
  const days = daysBetween(today, due);
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  if (days > 1) return `Due in ${days} days`;
  return days === -1 ? "1 day overdue" : `${-days} days overdue`;
}
