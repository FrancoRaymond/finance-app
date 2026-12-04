import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import SearchFilters from './SearchFilters';
import { useTransactionStore } from '../../store/transactionStore';

vi.mock('../../store/transactionStore', () => ({
  useTransactionStore: vi.fn(),
}));

describe('SearchFilters', () => {
  const sampleTransactions = [
    { id: 1, name: 'Netflix', category: 'Bills', recurring: true, date: '2026-08-01', amount: -200 },
    { id: 2, name: 'Electric Bill', category: 'bills', recurring: true, date: '2026-08-15', amount: -900 },
    { id: 3, name: 'Water Utility', category: 'Bills', recurring: true, date: '2026-08-10', amount: -450 },
    { id: 4, name: 'One-off Repair', category: 'Bills', recurring: false, date: '2026-08-20', amount: -600 },
    { id: 5, name: 'Groceries', category: 'Food', recurring: true, date: '2026-08-18', amount: -750 },
  ];

  const setFilteredBillsMock = vi.fn();
  const setSearchInputMock = vi.fn();
  const setSortTypeMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useTransactionStore.mockReturnValue({ transactions: sampleTransactions });
  });

  const renderComponent = ({
    searchInput = '',
    sortType = 'Latest',
  } = {}) =>
    render(
      <SearchFilters
        setFilteredBills={setFilteredBillsMock}
        searchInput={searchInput}
        setSearchInput={setSearchInputMock}
        sortType={sortType}
        setSortType={setSortTypeMock}
      />
    );

  const getLatestFilteredBills = () => {
    const calls = setFilteredBillsMock.mock.calls;
    return calls[calls.length - 1][0];
  };

  it('filters to recurring bills only and sorts by Latest by default', () => {
    renderComponent({ sortType: 'Latest' });

    const filtered = getLatestFilteredBills();
    expect(filtered.map((item) => item.name)).toEqual([
      'Electric Bill',
      'Water Utility',
      'Netflix',
    ]);
  });

  it('filters recurring bills by searchInput prefix case-insensitively', () => {
    renderComponent({ searchInput: 'ne', sortType: 'Latest' });

    const filtered = getLatestFilteredBills();
    expect(filtered.map((item) => item.name)).toEqual(['Netflix']);
  });

  it('sorts bills by A-Z and Z-A', () => {
    const { rerender } = renderComponent({ sortType: 'A-Z' });
    expect(getLatestFilteredBills().map((item) => item.name)).toEqual([
      'Electric Bill',
      'Netflix',
      'Water Utility',
    ]);

    rerender(
      <SearchFilters
        setFilteredBills={setFilteredBillsMock}
        searchInput=""
        setSearchInput={setSearchInputMock}
        sortType="Z-A"
        setSortType={setSortTypeMock}
      />
    );
    expect(getLatestFilteredBills().map((item) => item.name)).toEqual([
      'Water Utility',
      'Netflix',
      'Electric Bill',
    ]);
  });

  it('sorts bills by Oldest, Highest, and Lowest', () => {
    const { rerender } = renderComponent({ sortType: 'Oldest' });
    expect(getLatestFilteredBills().map((item) => item.name)).toEqual([
      'Netflix',
      'Water Utility',
      'Electric Bill',
    ]);

    rerender(
      <SearchFilters
        setFilteredBills={setFilteredBillsMock}
        searchInput=""
        setSearchInput={setSearchInputMock}
        sortType="Highest"
        setSortType={setSortTypeMock}
      />
    );
    expect(getLatestFilteredBills().map((item) => item.name)).toEqual([
      'Electric Bill',
      'Water Utility',
      'Netflix',
    ]);

    rerender(
      <SearchFilters
        setFilteredBills={setFilteredBillsMock}
        searchInput=""
        setSearchInput={setSearchInputMock}
        sortType="Lowest"
        setSortType={setSortTypeMock}
      />
    );
    expect(getLatestFilteredBills().map((item) => item.name)).toEqual([
      'Netflix',
      'Water Utility',
      'Electric Bill',
    ]);
  });

  it('calls setSearchInput and setSortType when user interacts with controls', () => {
    renderComponent();

    fireEvent.change(screen.getByPlaceholderText('Search bills'), {
      target: { value: 'Water' },
    });
    expect(setSearchInputMock).toHaveBeenCalledWith('Water');

    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'A-Z' },
    });
    expect(setSortTypeMock).toHaveBeenCalledWith('A-Z');
  });
});