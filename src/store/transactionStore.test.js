import { describe, it, expect, beforeEach } from 'vitest';
import { useTransactionStore } from './transactionStore';

const sampleTransactions = [
  { id: 't1', name: 'Spotify', category: 'Entertainment', amount: '-12.99', date: '2026-12-01' },
  { id: 't2', name: 'Spar Supermarket', category: 'Groceries', amount: '-85.50', date: '2026-12-05' },
  { id: 't3', name: 'Salary Deposit', category: 'Income', amount: '+3500.00', date: '2026-12-03' },
  { id: 't4', name: 'Sparkle Car Wash', category: 'Services', amount: '-25.00', date: '2026-12-02' },
];

describe('useTransactionStore', () => {
  beforeEach(() => {
    useTransactionStore.setState({
      transactions: [],
      filteredTransactions: [],
    });
    localStorage.clear();
  });

  it('initializes with empty transactions and filteredTransactions arrays', () => {
    const state = useTransactionStore.getState();
    expect(state.transactions).toEqual([]);
    expect(state.filteredTransactions).toEqual([]);
  });

  it('prepends new transactions to the start of transactions', () => {
    useTransactionStore.getState().addTransaction(sampleTransactions[0]);
    useTransactionStore.getState().addTransaction(sampleTransactions[1]);

    expect(useTransactionStore.getState().transactions).toEqual([
      sampleTransactions[1],
      sampleTransactions[0],
    ]);
  });

  it('deletes a transaction by id without mutating other items', () => {
    useTransactionStore.setState({ transactions: sampleTransactions });

    useTransactionStore.getState().deleteTransaction('t2');

    const remaining = useTransactionStore.getState().transactions;
    expect(remaining).toHaveLength(3);
    expect(remaining.map((t) => t.id)).toEqual(['t1', 't3', 't4']);
  });

  it('persists only transactions to localStorage under "transaction-storage"', () => {
    useTransactionStore.getState().addTransaction(sampleTransactions[0]);

    const raw = localStorage.getItem('transaction-storage');
    expect(raw).not.toBeNull();

    const parsed = JSON.parse(raw);
    expect(parsed.state.transactions).toEqual([sampleTransactions[0]]);
    expect(parsed.state.filteredTransactions).toBeUndefined();
  });

  describe('sortTransactions', () => {
    beforeEach(() => {
      useTransactionStore.setState({ transactions: sampleTransactions });
    });

    it('filters by prefix searchTerm case-insensitively', () => {
      useTransactionStore.getState().sortTransactions('spa', 'all', '');

      expect(useTransactionStore.getState().filteredTransactions.map((t) => t.id)).toEqual([
        't2', 
        't4', 
      ]);
    });

    it('filters by category when categoryFilter is neither "all" nor empty', () => {
      useTransactionStore.getState().sortTransactions('', 'Groceries', '');
      expect(useTransactionStore.getState().filteredTransactions.map((t) => t.id)).toEqual(['t2']);

      useTransactionStore.getState().sortTransactions('', 'all', '');
      expect(useTransactionStore.getState().filteredTransactions).toHaveLength(4);
    });

    it('sorts by Latest and Oldest dates', () => {
      useTransactionStore.getState().sortTransactions('', 'all', 'Latest');
      expect(useTransactionStore.getState().filteredTransactions.map((t) => t.id)).toEqual([
        't2', // 2026-12-05
        't3', // 2026-12-03
        't4', // 2026-12-02
        't1', // 2026-12-01
      ]);

      useTransactionStore.getState().sortTransactions('', 'all', 'Oldest');
      expect(useTransactionStore.getState().filteredTransactions.map((t) => t.id)).toEqual([
        't1',
        't4',
        't3',
        't2',
      ]);
    });

    it('sorts alphabetically by name for A-Z and Z-A', () => {
      useTransactionStore.getState().sortTransactions('', 'all', 'A-Z');
      expect(useTransactionStore.getState().filteredTransactions.map((t) => t.name)).toEqual([
        'Salary Deposit',
        'Spar Supermarket',
        'Sparkle Car Wash',
        'Spotify',
      ]);

      useTransactionStore.getState().sortTransactions('', 'all', 'Z-A');
      expect(useTransactionStore.getState().filteredTransactions.map((t) => t.name)).toEqual([
        'Spotify',
        'Sparkle Car Wash',
        'Spar Supermarket',
        'Salary Deposit',
      ]);
    });

    it('sorts numerically by amount for Highest and Lowest', () => {
      useTransactionStore.getState().sortTransactions('', 'all', 'Highest');
      expect(useTransactionStore.getState().filteredTransactions.map((t) => t.id)).toEqual([
        't3', // +3500.00
        't1', // -12.99
        't4', // -25.00
        't2', // -85.50
      ]);

      useTransactionStore.getState().sortTransactions('', 'all', 'Lowest');
      expect(useTransactionStore.getState().filteredTransactions.map((t) => t.id)).toEqual([
        't2', // -85.50
        't4', // -25.00
        't1', // -12.99
        't3', // +3500.00
      ]);
    });

    it('combines searchTerm, categoryFilter, and sortType together', () => {
      useTransactionStore.getState().sortTransactions('sp', 'Entertainment', 'Latest');

      expect(useTransactionStore.getState().filteredTransactions.map((t) => t.id)).toEqual(['t1']);
    });
  });
});