import { Component, computed, inject, Signal, signal, WritableSignal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ListExpenseComponent } from "./components/list-expense-component/list-expense-component";
import { ExpenseResumeComponent } from "./components/expense-resume-component/expense-resume-component";
import { ExpenseStore, TabType } from './store/expenseStore';
import { injectDispatch } from '@ngrx/signals/events';
import { calendarEvents } from '../calendar/store/calendarEvent';
import { ExpenseTabEvents, IncomeModal } from './store/expenseEvents';
import { debouncedSignal } from './utils/debounce';
import { ExpenseDTO } from '../../types/generated';
import { ListExpenseByCategory } from './components/list-expense-by-tag/list-expense-by-category';
import { ExpenseWeek } from './components/expense-week/expense-week';
import { EXPENSE_WEEK_MOCK } from './mocks/expense-week.mock';
import { ModaleAccountComponent } from '../account/components/modale-account-component/modale-account-component';
import { ModaleTransferComponent } from '../account/components/modale-transfer-component/modale-transfer-component';
import { AccountStore } from '../account/store/accountStore';
import { InvitationCreateStore } from '../register/store/InvitationCreateStore';
import { InvitationCreateEvents } from '../register/store/InvitationCreateEvent';
import { AuthStore } from '../auth/store/AuthStore';

const SEARCH_DEBOUNCE_MS = 300;

@Component({
  selector: 'app-expense-component',
  imports: [ListExpenseComponent, ExpenseResumeComponent, ListExpenseByCategory, ExpenseWeek],
  providers: [InvitationCreateStore],
  templateUrl: './expense-component.html',
  styleUrl: './expense-component.scss',
})
export class ExpenseComponent {
  readonly store = inject(ExpenseStore);
  protected readonly accountStore = inject(AccountStore);
  protected readonly invitationStore = inject(InvitationCreateStore);
  private readonly dispatch = injectDispatch(calendarEvents);
  private readonly dispatchTabEvents = injectDispatch(ExpenseTabEvents);
  private readonly dispatchIncomEvents = injectDispatch(IncomeModal)
  private readonly dispatchInvitation = injectDispatch(InvitationCreateEvents);
  private readonly dialog = inject(MatDialog);
  protected readonly authStore = inject(AuthStore);


  protected readonly onglet = this.store.activeTab;
  protected readonly expenseWeek = EXPENSE_WEEK_MOCK;
  private readonly searchQuery: WritableSignal<string> = signal('');
  private readonly debouncedQuery: Signal<string> = debouncedSignal(this.searchQuery, SEARCH_DEBOUNCE_MS, '');
  protected readonly canDisplaySearchBar : Signal<boolean> = computed<boolean>(() => this.store.activeTab() !== 'category' && this.store.expenseDTOList().length > 0);

  protected readonly filteredDTOExpenses = computed<ExpenseDTO[]>(() => {
    const query = this.debouncedQuery()?.toLowerCase().trim() ?? '';
    const expenses = this.store.expenseDTOList();
    return query ? expenses.filter(({ label, amount }) => label.toLowerCase().includes(query) || String(amount).includes(query)) : expenses;
  });

  setTab(tab: TabType): void {
    this.dispatchTabEvents.changeTab({ tab });
  }

  createExpense(): void {
    this.dispatch.openExpenseModal({ isRecurring: this.store.activeTab() === 'recurring' });
  }

  openIncomeModal(): void {
    this.dispatchIncomEvents.openIncomeModal();
  }

  openCreateAccountModal(): void {
    this.dialog.open(ModaleAccountComponent, { width: '480px' });
  }

  openTransferModal(): void {
    this.dialog.open(ModaleTransferComponent, { width: '560px' });
  }

  createInvitation(): void {
    this.dispatchInvitation.createInvitation({ role: 'USER' });
  }

  search(query: string): void {
    this.searchQuery.set(query);
  }
}
