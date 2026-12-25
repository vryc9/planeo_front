import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { EXPENSE_WEEK_MOCK } from '../../mocks/expense-week.mock';
import { ExpenseWeek } from './expense-week';

describe('ExpenseWeek', () => {
  let fixture: ComponentFixture<ExpenseWeek>;
  let element: HTMLElement;

  /** Les textes, avec les espaces insécables d'Intl ramenés à des espaces simples. */
  const texts = (selector: string): string[] =>
    Array.from(element.querySelectorAll(selector)).map((node) => node.textContent!.replace(/\s+/g, ' ').trim());

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 23, 15) });
    fixture = TestBed.createComponent(ExpenseWeek);
    fixture.componentRef.setInput('expenseWeek', EXPENSE_WEEK_MOCK);
    fixture.detectChanges();
    element = fixture.nativeElement;
  });

  afterEach(() => vi.useRealTimers());

  it('affiche la semaine en cours et les semaines précédentes', () => {
    expect(texts('.current-week-title')).toEqual(['Cette semaine · 21 – 27 déc.']);
    expect(texts('.current-week-total')).toEqual(['29,00 €']);
    expect(texts('.current-week-count')).toEqual(['1 dépense']);
    expect(texts('.bubble')).toEqual(['L', 'M', 'M', 'J', 'V', 'S', 'D']);
    expect(texts('.day-amount')).toEqual(['29 €', '–', '–', '–', '–', '–', '–']);
    expect(texts('.previous-week-title')).toEqual(['14 – 20 déc.', '7 – 13 déc.', '30 nov. – 6 déc.']);
    expect(texts('.previous-week-total')).toEqual(['129,00 €', '0,00 €', '100,00 €']);
  });

  it('ouvre puis masque le détail de la semaine', () => {
    const button = element.querySelector<HTMLButtonElement>('.btn-detail')!;
    expect(element.querySelector('app-expense-week-detail')).toBeNull();

    button.click();
    fixture.detectChanges();
    expect(texts('.btn-detail')).toEqual(['Masquer']);
    expect(texts('.chart-day.today .chart-label')).toEqual(['Mer 23']);
    // Jours passés sans dépense : 0,00 € ; jours à venir : –
    expect(texts('.chart-amount')).toEqual(['29,00 €', '0,00 €', '0,00 €', '–', '–', '–', '–']);
    expect(texts('.expense-label')).toEqual(['sefsef']);
    expect(texts('.expense-amount')).toEqual(['−29,00 €']);

    button.click();
    fixture.detectChanges();
    expect(element.querySelector('app-expense-week-detail')).toBeNull();
  });
});
