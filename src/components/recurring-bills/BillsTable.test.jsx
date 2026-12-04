import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import BillsTable from './BillsTable';
import { useRecurringBillsStore } from '../../store/recurringBillsStore';

vi.mock('../../store/recurringBillsStore', () => ({
  useRecurringBillsStore: vi.fn(),
}));

describe('BillsTable', () => {
  const getBillStatusMock = vi.fn();
  const dateSuffixMock = vi.fn();

  const sampleBills = [
    {
      id: 1,
      name: 'Internet Fibre',
      date: '2026-12-01',
      amount: '-799.00',
      image: '/fibre.png',
    },
    {
      id: 2,
      name: 'Electricity',
      date: '2026-12-05',
      amount: '-650.00',
      image: '/power.png',
    },
    {
      id: 3,
      name: 'Cloud Storage',
      date: '2026-12-20',
      amount: '-120.00',
      image: '/cloud.png',
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();

    getBillStatusMock.mockImplementation((date) => {
      if (date === '2026-12-01') return 'paid';
      if (date === '2026-12-05') return 'due';
      return 'upcoming';
    });

    dateSuffixMock.mockImplementation((date) => {
      if (date === '2026-12-01') return '1st';
      if (date === '2026-12-05') return '5th';
      return '20th';
    });

    useRecurringBillsStore.mockReturnValue({
      getBillStatus: getBillStatusMock,
      dateSuffix: dateSuffixMock,
    });
  });

  it('renders bill rows, formatted dates, amounts, and status indicators', () => {
    render(<BillsTable filteredBills={sampleBills} />);

    expect(screen.getByText('Internet Fibre')).toBeInTheDocument();
    expect(screen.getByText('Monthly-1st')).toBeInTheDocument();
    expect(screen.getByText('Monthly-1st')).toHaveClass('text-[#277c78]');

    expect(screen.getByText('Electricity')).toBeInTheDocument();
    expect(screen.getByText('Monthly-5th')).toBeInTheDocument();
    const dueAmount = screen.getByText(/650/);
    expect(dueAmount).toHaveClass('text-red-700');

    expect(screen.getByText('Cloud Storage')).toBeInTheDocument();
    expect(screen.getByText('Monthly-20th')).toBeInTheDocument();
    expect(screen.getByText(/120/)).toBeInTheDocument();
  });

  it('renders table headers cleanly when filteredBills is empty', () => {
    render(<BillsTable filteredBills={[]} />);

    expect(screen.getByText('Bill title')).toBeInTheDocument();
    expect(screen.getByText('Bill date')).toBeInTheDocument();
    expect(screen.getByText('Amount')).toBeInTheDocument();
  });
});