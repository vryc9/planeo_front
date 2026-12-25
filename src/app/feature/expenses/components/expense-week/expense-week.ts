import { Component, computed, input, InputSignal, signal, Signal } from '@angular/core';
import { ExpenseWeekDTO } from '../../../../types/generated';
import {
  addDays,
  formatEuro,
  formatRoundedEuro,
  formatWeekday,
  formatWeekRange,
  parseLocalDate,
} from '../../utils/week-format';
import { ExpenseWeekDetail } from '../expense-week-detail/expense-week-detail';

type DayBubble = {
  weekday: string;
  amount: string;
  /** null quand il n'y a aucune dépense ce jour-là. */
  background: string | null;
  isLight: boolean;
};

const MIN_BUBBLE_OPACITY = 0.14;
/** Au-delà de cette opacité, la pastille est trop claire pour du texte blanc. */
const LIGHT_BUBBLE_OPACITY = 0.6;

@Component({
  selector: 'app-expense-week',
  imports: [ExpenseWeekDetail],
  templateUrl: './expense-week.html',
  styleUrl: './expense-week.css',
})
export class ExpenseWeek {
  readonly expenseWeek: InputSignal<ExpenseWeekDTO> = input.required<ExpenseWeekDTO>();

  protected readonly detailOpen = signal(false);

  protected readonly formatEuro = formatEuro;
  protected readonly formatWeekRange = formatWeekRange;

  protected readonly dayBubbles: Signal<DayBubble[]> = computed(() => {
    const { weekStart, dailyTotals } = this.expenseWeek().currentWeek;
    const start = parseLocalDate(weekStart);
    const highest = Math.max(...dailyTotals);

    return dailyTotals.map((total, index) => {
      const weekday = formatWeekday(addDays(start, index));
      if (total <= 0) return { weekday, amount: '–', background: null, isLight: false };

      const opacity = MIN_BUBBLE_OPACITY + (1 - MIN_BUBBLE_OPACITY) * (total / highest);
      return {
        weekday,
        amount: formatRoundedEuro(total),
        background: `rgba(255, 255, 255, ${opacity.toFixed(2)})`,
        isLight: opacity >= LIGHT_BUBBLE_OPACITY,
      };
    });
  });

  protected toggleDetail(): void {
    this.detailOpen.update((open) => !open);
  }
}
