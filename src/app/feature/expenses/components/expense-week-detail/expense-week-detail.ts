import { Component, computed, input, InputSignal, Signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ExpenseDTO } from '../../../../types/generated';
import { CurrentWeekDTO } from '../../types/ExpenseWeekDTO';
import { addDays, formatEuro, formatWeekday, parseLocalDate } from '../../utils/week-format';

type DayBar = {
  label: string;
  amount: string;
  height: number;
  isEmpty: boolean;
  isToday: boolean;
};

type DayGroup = {
  date: string;
  weekday: string;
  dayOfMonth: number;
  total: string;
  expenses: ExpenseDTO[];
};

const MAX_BAR_HEIGHT = 72;
const MIN_BAR_HEIGHT = 4;

@Component({
  selector: 'app-expense-week-detail',
  imports: [MatIconModule],
  templateUrl: './expense-week-detail.html',
  styleUrl: './expense-week-detail.css',
})
export class ExpenseWeekDetail {
  readonly week: InputSignal<CurrentWeekDTO> = input.required<CurrentWeekDTO>();

  protected readonly formatEuro = formatEuro;

  protected readonly bars: Signal<DayBar[]> = computed(() => {
    const { weekStart, dailyTotals } = this.week();
    const start = parseLocalDate(weekStart);
    const today = addDays(new Date(), 0).getTime();
    const highest = Math.max(...dailyTotals);

    return dailyTotals.map((total, index) => {
      const date = addDays(start, index);
      const isEmpty = total <= 0;
      const isFuture = date.getTime() > today;
      return {
        label: `${formatWeekday(date).slice(0, 3)} ${date.getDate()}`,
        amount: isEmpty && isFuture ? '–' : formatEuro(total),
        height: isEmpty
          ? MIN_BAR_HEIGHT
          : Math.max(MIN_BAR_HEIGHT, Math.round((total / highest) * MAX_BAR_HEIGHT)),
        isEmpty,
        isToday: date.getTime() === today,
      };
    });
  });

  /** Du jour le plus récent au plus ancien. */
  protected readonly dayGroups: Signal<DayGroup[]> = computed(() =>
    this.week()
      .days.toSorted((a, b) => b.date.localeCompare(a.date))
      .map(({ date, total, expenses }) => {
        const localDate = parseLocalDate(date);
        return {
          date,
          weekday: formatWeekday(localDate).slice(0, 3),
          dayOfMonth: localDate.getDate(),
          total: formatEuro(total),
          expenses,
        };
      })
  );
}
