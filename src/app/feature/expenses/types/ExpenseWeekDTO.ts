import { ExpenseDTO } from '../../../types/generated';

/** Les dates sont au format ISO `yyyy-MM-dd` (LocalDate côté back). */
export interface ExpenseWeekDTO {
  currentWeek: CurrentWeekDTO;
  previousWeeks: WeekSummaryDTO[];
}

export interface WeekSummaryDTO {
  weekStart: string;
  weekEnd: string;
  total: number;
  expenseCount: number;
}

export interface CurrentWeekDTO extends WeekSummaryDTO {
  /** Un total par jour, du lundi au dimanche. */
  dailyTotals: number[];
  /** Uniquement les jours qui contiennent au moins une dépense. */
  days: DayExpensesDTO[];
}

export interface DayExpensesDTO {
  date: string;
  total: number;
  expenses: ExpenseDTO[];
}
