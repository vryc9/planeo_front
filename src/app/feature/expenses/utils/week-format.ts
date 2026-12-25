const euroFormat = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
const roundedEuroFormat = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});
const weekdayFormat = new Intl.DateTimeFormat('fr-FR', { weekday: 'long' });
const monthFormat = new Intl.DateTimeFormat('fr-FR', { month: 'short' });

export const formatEuro = (amount: number): string => euroFormat.format(amount);

export const formatRoundedEuro = (amount: number): string => roundedEuroFormat.format(amount);

/** Lit une date `yyyy-MM-dd` en heure locale (`new Date(iso)` la lirait en UTC). */
export function parseLocalDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** « Lundi », « Mardi »… */
export function formatWeekday(date: Date): string {
  const weekday = weekdayFormat.format(date);
  return weekday.charAt(0).toUpperCase() + weekday.slice(1);
}

/** « 7 – 13 déc. » ou « 30 nov. – 6 déc. » si la semaine est à cheval sur deux mois. */
export function formatWeekRange(weekStart: string, weekEnd: string): string {
  const start = parseLocalDate(weekStart);
  const end = parseLocalDate(weekEnd);
  const startMonth = start.getMonth() === end.getMonth() ? '' : ` ${monthFormat.format(start)}`;
  return `${start.getDate()}${startMonth} – ${end.getDate()} ${monthFormat.format(end)}`;
}
