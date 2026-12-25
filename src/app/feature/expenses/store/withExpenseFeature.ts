import { inject } from "@angular/core";
import { signalStoreFeature, withProps } from "@ngrx/signals";
import { event, Events, injectDispatch, withEventHandlers } from "@ngrx/signals/events";
import { ExpenseService } from "../services/expense-service.service";
import { ExpenseAmountByCategoryEvents, ExpenseByCategoryEvents, ExpenseEvents, ExpensePerMountEvent, ExpensePerWeek, ExpenseTabEvents } from "./expenseEvents";
import { exhaustMap, filter, map, switchMap, tap } from "rxjs";
import { mapResponse } from "@ngrx/operators";
import { ToastEvents } from '../../../shared/toast/store/toastEvents';
import { ConfirmDialogService } from "../../../shared/confirm-dialog/confirm-dialog.service";
import { ErrorEvents } from "../../../shared/error/store/error-events";
import { ErrorDetail } from "../../../shared/error/error";

export function withExpenseEventsHandler() {
  return signalStoreFeature(
    withProps(() => ({
      toast: injectDispatch(ToastEvents),
      events: inject(Events),
      service: inject(ExpenseService),
      confirmationDialog: inject(ConfirmDialogService)
    })),
    withEventHandlers(
      ({ toast, events, service, confirmationDialog }) => {
        return {
          createExpense$: events.on(ExpenseEvents.createExpense).pipe(
            switchMap(({ payload }) =>
              service.createExpense(payload.expense).pipe(
                mapResponse({
                  next: (expense) => {
                    toast.show({ description: "La dépense a bien été créée", title: "Creation de la dépense", variant: "success" })
                    return ExpenseEvents.createExpenseSuccess({ expense })
                  },
                  error: (error) =>
                    ExpenseEvents.createExpenseFailure({ error }),
                })
              )
            )
          ),
          loadExpense$: events.on(
            ExpenseEvents.loadExpense,
            ExpenseEvents.deleteExpenseSuccess,
            ExpenseEvents.updateExpenseSuccess,
            ExpenseEvents.createExpenseSuccess)
            .pipe(
              switchMap(_ =>
                service.getAllExpense().pipe(
                  mapResponse({
                    next: (expenses) => ExpenseEvents.loadExpenseSuccess({ expenses }),
                    error: (error) =>
                      ExpenseEvents.loadExpenseFailure({ error }),
                  })
                )
              )
            ),
          loadExpensePerMount$: events.on(
            ExpensePerMountEvent.loadExpensePerMonth, ExpenseEvents.createExpenseSuccess, ExpenseEvents.deleteExpenseSuccess)
            .pipe(
              switchMap(_ =>
                service.getExpensePerMonth().pipe(
                  mapResponse({
                    next: (expenses) => ExpensePerMountEvent.loadExpensePerMonthSuccess({ expenses }),
                    error: (error) =>
                      ExpenseEvents.loadExpenseFailure({ error }),
                  })
                )
              )
            ),
          getExpensesForLastMonths$: events.on(
            ExpenseEvents.loadExpenseForLastMonths, ExpenseEvents.createExpenseSuccess, ExpenseEvents.deleteExpenseSuccess, ExpenseEvents.updateExpenseSuccess)
            .pipe(
              switchMap(_ =>
                service.getExpensesForLastMonths().pipe(
                  mapResponse({
                    next: (expenses) => ExpenseEvents.loadExpenseForLastMonthsSuccess({ expenses }),
                    error: (error) =>
                      ExpenseEvents.loadExpenseFailure({ error }),
                  })
                )
              )
            ),
          loadExpenseAmountByCategory$: events.on(ExpenseAmountByCategoryEvents.loadExpenseAmountByCategory, ExpenseEvents.createExpenseSuccess, ExpenseEvents.deleteExpenseSuccess)
            .pipe(
              switchMap(_ =>
                service.getExpenseAmountByCategories().pipe(
                  mapResponse({
                    next: (expenseAmountByTags) => ExpenseAmountByCategoryEvents.loadExpenseAmountByCategorySuccess({ expenseAmountByCategory: expenseAmountByTags }),
                    error: (error) => ExpenseAmountByCategoryEvents.loadExpenseAmountByCategoryFailure({ error }),
                  })
                )
              )
            ),
          deleteExpense$: events.on(ExpenseEvents.deleteExpense).pipe(
            switchMap(({ payload: { expense } }) =>
              confirmationDialog.confirm({
                title: 'Supprimer la dépense',
                message: `Voulez-vous vraiment supprimer "${expense.label}" ? Cette action est irréversible.`,
                confirmLabel: 'Supprimer',
                variant: 'danger',
              }).pipe(
                filter((confirmed): confirmed is true => confirmed),
                map(() => expense),
              ),
            ),
            exhaustMap((expense) =>
              service.delete(expense).pipe(
                mapResponse({
                  next: () => ExpenseEvents.deleteExpenseSuccess(),
                  error: (error) => ExpenseEvents.deleteExpenseFailure({ error }),
                }),
              ),
            ),
          ),
          updateExpense$: events.on(ExpenseEvents.updateExpense).pipe(
            switchMap(({ payload }) =>
              service.update(payload.expense).pipe(
                mapResponse({
                  next: (expense) => ExpenseEvents.updateExpenseSuccess({ expense }),
                  error: (error) =>
                    ExpenseEvents.updateExpenseFailure({ error }),
                })
              )
            )
          ),
          loadExpensesByCategory: events.on(ExpenseTabEvents.changeTab).pipe(
            filter(({ payload: { tab } }) => tab === 'category'),
            switchMap(_ =>
              service.getExpensesByCategory().pipe(
                mapResponse({
                  next: (expensesByCategory) => ExpenseByCategoryEvents.loadExpenseByCategorySuccess({ expensesByCategory }),
                  error: (error) => ExpenseAmountByCategoryEvents.loadExpenseAmountByCategoryFailure({ error }),
                })
              )
            )
          ),
          loadExpensePerWeek: events.on(ExpenseTabEvents.changeTab).pipe(
            filter(({ payload: { tab } }) => tab === 'week'),
            switchMap(_ =>
              service.getExpensePerWeeks().pipe(
                mapResponse({
                  next: (expenseWeeks) => ExpensePerWeek.loadExpenseWeeksSuccess({ expenseWeeks }),
                  error: (error: ErrorDetail) => ErrorEvents.error({ error }),
                })
              )
            )
          )
        };
      }
    )
  )
}
