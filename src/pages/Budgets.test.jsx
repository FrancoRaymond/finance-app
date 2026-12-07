import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest'; // or '@jest/globals'
import Budgets from './Budgets';
import { useBudgetsStore } from '../store/budgetsStore';
import { useTransactionStore } from '../store/transactionStore';

vi.mock('../store/budgetsStore', () => ({
  useBudgetsStore: vi.fn(),
}));

vi.mock('../store/transactionStore', () => ({
  useTransactionStore: vi.fn(),
}));

vi.mock('../utils/CurrencyFormatter', () => ({
  CurrencyFormatter: (val) => `$${Number(val).toFixed(2)}`,
}));

vi.mock('../components/Chart', () => ({
  default: () => <div data-testid="mock-chart">Chart Component</div>,
}));

vi.mock('../components/budgets/BudgetForm', () => ({
  default: ({ setShowBudgetForm, editingBudget, setEditingBudget }) => (
    <div data-testid="mock-budget-form">
      <span>{editingBudget ? `Editing: ${editingBudget.category}` : 'Creating New Budget'}</span>
      <button
        onClick={() => {
          setEditingBudget(null);
          setShowBudgetForm(false);
        }}
      >
        Close Form
      </button>
    </div>
  ),
}));

vi.mock('../components/budgets/BudgetCard', () => ({
  default: ({ budget, handleEdit }) => (
    <div data-testid={`budget-card-${budget.id}`}>
      <span>{budget.category}</span>
      <button onClick={() => handleEdit(budget)}>Edit {budget.category}</button>
    </div>
  ),
}));

// Mock Data
const mockBudgets = [
  { id: '1', category: 'entertainment', amount: 100, theme: '#277C78' },
  { id: '2', category: 'groceries', amount: 300, theme: '#82C9D7' },
];

const mockTransactions = [
  { id: 't1', category: 'Entertainment', amount: '-25.50' }, // Matches (case-insensitive) & negative
  { id: 't2', category: 'entertainment', amount: '-14.50' }, // Matches & negative
  { id: 't3', category: 'entertainment', amount: '+50.00' }, // Positive (refund/income) - should be ignored
  { id: 't4', category: 'dining', amount: '-40.00' },        // Different category - should be ignored
];

describe('Budgets Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useTransactionStore.mockReturnValue({ transactions: [] });
  });

  it('renders empty state when there are no budgets', () => {
    useBudgetsStore.mockReturnValue({ budgets: [] });

    render(<Budgets />);

    expect(screen.getByText('Budgets')).toBeInTheDocument();
    expect(screen.getByText('Added budgets will appear here')).toBeInTheDocument();
    expect(screen.queryByTestId('mock-chart')).not.toBeInTheDocument();
  });

  it('renders budgets, chart, and cards when budgets exist', () => {
    useBudgetsStore.mockReturnValue({ budgets: mockBudgets });

    render(<Budgets />);

    expect(screen.queryByText('Added budgets will appear here')).not.toBeInTheDocument();
    expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
    expect(screen.getByText('Spending summary')).toBeInTheDocument();

    // Check capitalized category names in summary
    expect(screen.getByText('Entertainment')).toBeInTheDocument();
    expect(screen.getByText('Groceries')).toBeInTheDocument();

    expect(screen.getByTestId('budget-card-1')).toBeInTheDocument();
    expect(screen.getByTestId('budget-card-2')).toBeInTheDocument();
  });

  it('calculates and formats amountSpent accurately (case-insensitive, expenses only)', () => {
    useBudgetsStore.mockReturnValue({ budgets: mockBudgets });
    useTransactionStore.mockReturnValue({ transactions: mockTransactions });

    render(<Budgets />);

    expect(screen.getByText('$40.00')).toBeInTheDocument();
    expect(screen.getByText('of $100.00')).toBeInTheDocument();

    expect(screen.getByText('$0.00')).toBeInTheDocument();
    expect(screen.getByText('of $300.00')).toBeInTheDocument();
  });

  it('opens the BudgetForm in create mode when "+Add new Budget" is clicked', () => {
    useBudgetsStore.mockReturnValue({ budgets: [] });

    render(<Budgets />);

    expect(screen.queryByTestId('mock-budget-form')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /\+Add new Budget/i }));

    expect(screen.getByTestId('mock-budget-form')).toBeInTheDocument();
    expect(screen.getByText('Creating New Budget')).toBeInTheDocument();
  });

  it('opens the BudgetForm in edit mode when a BudgetCard triggers handleEdit', () => {
    useBudgetsStore.mockReturnValue({ budgets: mockBudgets });

    render(<Budgets />);

 
    fireEvent.click(screen.getByRole('button', { name: /Edit entertainment/i }));

   
    expect(screen.getByTestId('mock-budget-form')).toBeInTheDocument();
    expect(screen.getByText('Editing: entertainment')).toBeInTheDocument();
  });
});