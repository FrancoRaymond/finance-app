import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Summary from './Summary';
import { useRecurringBillsStore } from '../../store/recurringBillsStore';
import { useTransactionStore } from '../../store/transactionStore';

vi.mock('../../store/recurringBillsStore', () => ({
  useRecurringBillsStore: vi.fn(),
}));

vi.mock('../../store/transactionStore', () => ({
  useTransactionStore: vi.fn(),
}));

describe('Summary', () => {
  const getPaidBillsMock = vi.fn();
  const getUpcomingBillsMock = vi.fn();
  const getDueSoonBillsMock = vi.fn();
  const getBillsMock = vi.fn();

  const initialTransactions = [{ id: 1, amount: '-100.00' }];

  beforeEach(() => {
    vi.clearAllMocks();

    getPaidBillsMock.mockReturnValue([
      { id: 1, amount: '-120.00' },
      { id: 2, amount: '-180.00' },
    ]);
    getUpcomingBillsMock.mockReturnValue([
      { id: 3, amount: '-450.00' },
    ]);
    getDueSoonBillsMock.mockReturnValue([
      { id: 4, amount: '-75.50' },
      { id: 5, amount: '-24.50' },
    ]);

    useRecurringBillsStore.mockReturnValue({
      getPaidBills: getPaidBillsMock,
      getUpcomingBills: getUpcomingBillsMock,
      getDueSoonBills: getDueSoonBillsMock,
      getBills: getBillsMock,
    });

    useTransactionStore.mockReturnValue({
      transactions: initialTransactions,
    });
  });

  it('renders counts and summed totals for paid, upcoming, and due soon bills', () => {
    render(<Summary />);

    const paidRow = screen.getByText('Paid bills').closest('div');
    expect(paidRow).toHaveTextContent('2');
    expect(paidRow).toHaveTextContent(/300/);

    const upcomingRow = screen.getByText('Total upcoming').closest('div');
    expect(upcomingRow).toHaveTextContent('1');
    expect(upcomingRow).toHaveTextContent(/450/);

    const dueRow = screen.getByText('Due soon').closest('div');
    expect(dueRow).toHaveTextContent('2');
    expect(dueRow).toHaveTextContent(/100/);
  });

  it('renders zero counts and zero totals when there are no bills', () => {
    getPaidBillsMock.mockReturnValue([]);
    getUpcomingBillsMock.mockReturnValue([]);
    getDueSoonBillsMock.mockReturnValue([]);

    render(<Summary />);

    expect(screen.getByText('Paid bills').closest('div')).toHaveTextContent('0');
    expect(screen.getByText('Total upcoming').closest('div')).toHaveTextContent('0');
    expect(screen.getByText('Due soon').closest('div')).toHaveTextContent('0');
  });

  it('calls getBills on mount and again when transactions change', () => {
    const { rerender } = render(<Summary />);
    expect(getBillsMock).toHaveBeenCalledTimes(1);

    rerender(<Summary />);
    expect(getBillsMock).toHaveBeenCalledTimes(1);

    useTransactionStore.mockReturnValue({
      transactions: [...initialTransactions, { id: 2, amount: '-50.00' }],
    });
    rerender(<Summary />);
    expect(getBillsMock).toHaveBeenCalledTimes(2);
  });
});