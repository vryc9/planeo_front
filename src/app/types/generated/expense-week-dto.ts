import type { CurrentWeekDTO } from './current-week-dto';
import type { WeekSummaryDTO } from './week-summary-dto';

export interface ExpenseWeekDTO {
  currentWeek: CurrentWeekDTO;
  previousWeeks: WeekSummaryDTO[];
}
