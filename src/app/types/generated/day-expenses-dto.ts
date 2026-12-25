import type { ExpenseDTO } from './expense-dto';

export interface DayExpensesDTO {
  date: string;
  total: number;
  expenses: ExpenseDTO[];
}
