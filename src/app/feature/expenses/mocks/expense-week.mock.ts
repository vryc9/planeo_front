import { ExpenseStatus } from '../../../types/generated';
import { ExpenseWeekDTO } from '../types/ExpenseWeekDTO';

// TODO: à supprimer une fois l'endpoint des dépenses par semaine branché.
export const EXPENSE_WEEK_MOCK: ExpenseWeekDTO = {
  currentWeek: {
    weekStart: '2026-12-21',
    weekEnd: '2026-12-27',
    total: 29,
    expenseCount: 1,
    dailyTotals: [29, 0, 0, 0, 0, 0, 0],
    days: [
      {
        date: '2026-12-21',
        total: 29,
        expenses: [
          {
            id: 93,
            amount: 29,
            category: { id: 23, name: 'kjkj', icon: '10k' },
            status: ExpenseStatus.PROCESSED,
            date: '2026-12-21',
            label: 'sefsef',
            recurring: false,
          },
        ],
      },
    ],
  },
  previousWeeks: [
    { weekStart: '2026-12-14', weekEnd: '2026-12-20', total: 129, expenseCount: 1 },
    { weekStart: '2026-12-07', weekEnd: '2026-12-13', total: 0, expenseCount: 0 },
    { weekStart: '2026-11-30', weekEnd: '2026-12-06', total: 100, expenseCount: 1 },
  ],
};
