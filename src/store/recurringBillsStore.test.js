import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useRecurringBillsStore } from './recurringBillsStore';
import { useTransactionStore } from './transactionStore';

vi.mock('./transactionStore', () => ({
  useTransactionStore: {
    getState: vi.fn(),
  },
}));

describe('useRecurringBillsStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 15, 12, 0, 0));

    useRecurringBillsStore.setState({
      sortedBills: [],
      totalBills: 0,
      filteredBills: [],
    });

    useTransactionStore.getState.mockReturnValue({ transactions: [] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('initializes with default state', () => {
    const state = useRecurringBillsStore.getState();
    expect(state.sortedBills).toEqual([]);
    expect(state.totalBills).toBe(0);
    expect(state.filteredBills).toEqual([]);
  });

  it('filters recurring "Bills" transactions and calculates totalBills', () => {
    useTransactionStore.getState.mockReturnValue({
      transactions: [
        { id: '1', category: 'Bills', recurring: true, amount: '-120.50', date: '2026-06-16' },
        { id: '2', category: 'bills', recurring: true, amount: '-80.00', date: '2026-06-20' },
        { id: '3', category: 'Bills', recurring: false, amount: '-50.00', date: '2026-06-10' }, // not recurring
        { id: '4', category: 'Groceries', recurring: true, amount: '-200.00', date: '2026-06-12' }, // wrong category
      ],
    });

    useRecurringBillsStore.getState().getBills();

    const state = useRecurringBillsStore.getState();
    expect(state.sortedBills).toHaveLength(2);
    expect(state.sortedBills.map((b) => b.id)).toEqual(['1', '2']);
    expect(state.totalBills).toBe(200.5);
  });

  describe('getBillStatus', () => {
    it('returns "due" when due date is 0 to 3 days ahead', () => {
  
      expect(useRecurringBillsStore.getState().getBillStatus('2026-05-15')).toBe('due');
      expect(useRecurringBillsStore.getState().getBillStatus('2026-05-18')).toBe('due');
    });

    it('returns "upcoming" when due date is 4 to 7 days ahead', () => {
    
      expect(useRecurringBillsStore.getState().getBillStatus('2026-05-19')).toBe('upcoming');
      expect(useRecurringBillsStore.getState().getBillStatus('2026-05-22')).toBe('upcoming');
    });

    it('returns "paid" when due date was 1 to 7 days ago', () => {
     
      expect(useRecurringBillsStore.getState().getBillStatus('2026-05-14')).toBe('paid');
      expect(useRecurringBillsStore.getState().getBillStatus('2026-05-08')).toBe('paid');
    });

    it('returns "not due" outside those windows', () => {
      expect(useRecurringBillsStore.getState().getBillStatus('2026-05-01')).toBe('not due');
      expect(useRecurringBillsStore.getState().getBillStatus('2026-05-28')).toBe('not due');
    });
  });

  it('filters paid, upcoming, and due-soon bills from sortedBills', () => {
    useRecurringBillsStore.setState({
      sortedBills: [
        { id: 'paid-1', date: '2026-05-12' },     // 3 days ago -> paid
        { id: 'due-1', date: '2026-05-17' },      // 2 days ahead -> due
        { id: 'upcoming-1', date: '2026-05-20' }, // 5 days ahead -> upcoming
        { id: 'later-1', date: '2026-05-28' },    // 13 days ahead -> not due
      ],
    });

    const store = useRecurringBillsStore.getState();
    expect(store.getPaidBills().map((b) => b.id)).toEqual(['paid-1']);
    expect(store.getDueSoonBills().map((b) => b.id)).toEqual(['due-1']);
    expect(store.getUpcomingBills().map((b) => b.id)).toEqual(['upcoming-1']);
  });

  describe('dateSuffix', () => {
    it('formats ordinal day numbers with leading zero and proper suffix', () => {
      const { dateSuffix } = useRecurringBillsStore.getState();
      expect(dateSuffix('2026-06-01')).toBe('01st');
      expect(dateSuffix('2026-06-02')).toBe('02nd');
      expect(dateSuffix('2026-06-03')).toBe('03rd');
      expect(dateSuffix('2026-06-04')).toBe('04th');
      expect(dateSuffix('2026-06-11')).toBe('11th');
      expect(dateSuffix('2026-06-12')).toBe('12th');
      expect(dateSuffix('2026-06-13')).toBe('13th');
      expect(dateSuffix('2026-06-21')).toBe('21st');
      expect(dateSuffix('2026-06-22')).toBe('22nd');
      expect(dateSuffix('2026-06-23')).toBe('23rd');
    });
  });
});