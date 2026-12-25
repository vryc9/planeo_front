import type { DayExpensesDTO } from './day-expenses-dto';

export interface CurrentWeekDTO {
  weekStart: string;
  weekEnd: string;
  total: number;
  expenseCount: number;
  dailyTotals: number[];
  days: DayExpensesDTO[];
}
