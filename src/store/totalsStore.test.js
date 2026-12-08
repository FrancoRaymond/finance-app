import { describe, it, expect, vi, beforeEach } from 'vitest'; 
import { useTotalsStore } from './totalsStore';
import { useTransactionStore } from './transactionStore';
import { usePotsStore } from './potsStore';

vi.mock('./transactionStore', () => ({
  useTransactionStore: {
    getState: vi.fn(),
  },
}));

vi.mock('./potsStore', () => ({
  usePotsStore: {
    getState: vi.fn(),
  },
}));

describe('useTotalsStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useTotalsStore.setState({
      income: 0,
      expenses: 0,
      balance: 0,
    });

    useTransactionStore.getState.mockReturnValue({ transactions: [] });
    usePotsStore.getState.mockReturnValue({ pots: [] });
  });

  it('initializes with zeroed income, expenses, and balance', () => {
    const state = useTotalsStore.getState();
    expect(state.income).toBe(0);
    expect(state.expenses).toBe(0);
    expect(state.balance).toBe(0);
  });

  it('sets all totals to 0 when there are no transactions or pots', () => {
    useTotalsStore.getState().calculateTotals();

    expect(useTotalsStore.getState()).toMatchObject({
      income: 0,
      expenses: 0,
      balance: 0,
    });
  });

  it('calculates income, expenses, and balance (income minus expenses and total pots)', () => {
    useTransactionStore.getState.mockReturnValue({
      transactions: [
        { id: '1', amount: '+3000.00' },
        { id: '2', amount: '+500.50' },
        { id: '3', amount: '-850.00' },
        { id: '4', amount: '-150.50' },
      ],
    });

    usePotsStore.getState.mockReturnValue({
      pots: [
        { id: 'p1', amount: 400 },
        { id: 'p2', amount: 200 },
      ],
    });

   
    useTotalsStore.getState().calculateTotals();

    expect(useTotalsStore.getState()).toMatchObject({
      income: 3500.5,
      expenses: 1000.5,
      balance: 1900,
    });
  });

  it('allows negative balance when expenses plus pots exceed income', () => {
    useTransactionStore.getState.mockReturnValue({
      transactions: [
        { id: '1', amount: '+500' },
        { id: '2', amount: '-700' },
      ],
    });

    usePotsStore.getState.mockReturnValue({
      pots: [{ id: 'p1', amount: 300 }],
    });

    useTotalsStore.getState().calculateTotals();

    expect(useTotalsStore.getState()).toMatchObject({
      income: 500,
      expenses: 700,
      balance: -500,
    });
  });

  it('resets stale totals when transactions and pots are cleared', () => {
    useTransactionStore.getState.mockReturnValue({
      transactions: [{ id: '1', amount: '+1200' }],
    });
    usePotsStore.getState.mockReturnValue({
      pots: [{ id: 'p1', amount: 200 }],
    });
    useTotalsStore.getState().calculateTotals();
    expect(useTotalsStore.getState().balance).toBe(1000);

    useTransactionStore.getState.mockReturnValue({ transactions: [] });
    usePotsStore.getState.mockReturnValue({ pots: [] });
    useTotalsStore.getState().calculateTotals();

    expect(useTotalsStore.getState()).toMatchObject({
      income: 0,
      expenses: 0,
      balance: 0,
    });
  });
});