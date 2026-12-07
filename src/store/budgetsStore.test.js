import { describe, it, expect, beforeEach } from 'vitest'; 
import { useBudgetsStore } from './budgetsStore';

describe('useBudgetsStore', () => {
  beforeEach(() => {
   
    useBudgetsStore.setState({ budgets: [] });
    localStorage.clear();
  });

  it('initializes with an empty budgets array', () => {
    const { budgets } = useBudgetsStore.getState();
    expect(budgets).toEqual([]);
  });

  it('adds a new budget', () => {
    const newBudget = { id: '1', category: 'groceries', amount: 500, theme: '#277C78' };

    useBudgetsStore.getState().addBudget(newBudget);

    const { budgets } = useBudgetsStore.getState();
    expect(budgets).toHaveLength(1);
    expect(budgets[0]).toEqual(newBudget);
  });

  it('appends multiple budgets in order', () => {
    const budgetOne = { id: '1', category: 'groceries', amount: 500, theme: '#277C78' };
    const budgetTwo = { id: '2', category: 'dining', amount: 200, theme: '#82C9D7' };

    useBudgetsStore.getState().addBudget(budgetOne);
    useBudgetsStore.getState().addBudget(budgetTwo);

    expect(useBudgetsStore.getState().budgets).toEqual([budgetOne, budgetTwo]);
  });

  it('deletes a budget by id', () => {
    const budgetOne = { id: '1', category: 'groceries', amount: 500, theme: '#277C78' };
    const budgetTwo = { id: '2', category: 'dining', amount: 200, theme: '#82C9D7' };

    useBudgetsStore.setState({ budgets: [budgetOne, budgetTwo] });
    useBudgetsStore.getState().deleteBudget('1');

    const { budgets } = useBudgetsStore.getState();
    expect(budgets).toEqual([budgetTwo]);
  });

  it('does nothing when deleting a non-existent id', () => {
    const budgetOne = { id: '1', category: 'groceries', amount: 500, theme: '#277C78' };

    useBudgetsStore.setState({ budgets: [budgetOne] });
    useBudgetsStore.getState().deleteBudget('999');

    expect(useBudgetsStore.getState().budgets).toEqual([budgetOne]);
  });

  it('edits an existing budget partially without losing other fields', () => {
    const budgetOne = { id: '1', category: 'groceries', amount: 500, theme: '#277C78' };
    const budgetTwo = { id: '2', category: 'dining', amount: 200, theme: '#82C9D7' };

    useBudgetsStore.setState({ budgets: [budgetOne, budgetTwo] });
    useBudgetsStore.getState().editBudget('1', { amount: 650 });

    const { budgets } = useBudgetsStore.getState();
    expect(budgets[0]).toEqual({
      id: '1',
      category: 'groceries',
      amount: 650,
      theme: '#277C78',
    });
    expect(budgets[1]).toEqual(budgetTwo);
  });

  it('persists budgets to localStorage under "budgets-storage"', () => {
    const budgetOne = { id: '1', category: 'groceries', amount: 500, theme: '#277C78' };

    useBudgetsStore.getState().addBudget(budgetOne);

    const rawStorage = localStorage.getItem('budgets-storage');
    expect(rawStorage).not.toBeNull();

    const parsedStorage = JSON.parse(rawStorage);
    expect(parsedStorage.state.budgets).toEqual([budgetOne]);
  });
});