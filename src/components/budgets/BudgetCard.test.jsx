import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import BudgetCard from './BudgetCard';
import { useTransactionStore } from '../../store/transactionStore';
import { useBudgetsStore } from '../../store/budgetsStore';
import toast from 'react-hot-toast';

// 1. Mock Zustand stores
vi.mock('../../store/transactionStore', () => ({
  useTransactionStore: vi.fn(),
}));

vi.mock('../../store/budgetsStore', () => ({
  useBudgetsStore: vi.fn(),
}));

// 2. Mock toast notifications
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
  },
}));

// 3. Mock child components to isolate BudgetCard behavior
vi.mock('../EditAndDelete', () => ({
  default: ({ handleDeleteClick, handleEdit, data }) => (
    <div>
      <button onClick={() => handleEdit(data)}>Edit Budget</button>
      <button onClick={() => handleDeleteClick(data.id)}>Delete Budget</button>
    </div>
  ),
}));

vi.mock('../DeleteModal', () => ({
  default: ({ confirmDelete, setShowDeleteModal, data }) => (
    <div data-testid="delete-modal">
      <button onClick={() => confirmDelete(data.id)}>Yes, Confirm deletion</button>
      <button onClick={() => setShowDeleteModal(null)}>No, go back</button>
    </div>
  ),
}));

describe('BudgetCard', () => {
  const mockBudget = {
    id: 1,
    category: 'entertainment',
    amount: 500,
    theme: '#277C78',
  };

  const mockTransactions = [
    {
      id: 101,
      category: 'Entertainment',
      amount: '-50.00',
      name: 'Cinema Tickets',
      date: '12 Aug 2026',
      image: '/cinema.png',
    },
    {
      id: 102,
      category: 'entertainment',
      amount: '-100.00',
      name: 'Streaming Subscription',
      date: '20 Aug 2026',
      image: '/stream.png',
    },
    {
      id: 103,
      category: 'Entertainment',
      amount: '+200.00', // Income/refund — should be ignored in spent calculation
      name: 'Refund',
      date: '21 Aug 2026',
      image: '/refund.png',
    },
    {
      id: 104,
      category: 'Groceries', // Different category — should be ignored
      amount: '-80.00',
      name: 'Supermarket',
      date: '22 Aug 2026',
      image: '/food.png',
    },
  ];

  const deleteBudgetMock = vi.fn();
  const handleEditMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useBudgetsStore.mockReturnValue({ deleteBudget: deleteBudgetMock });
  });

  const renderComponent = (budget = mockBudget) =>
    render(
      <MemoryRouter>
        <BudgetCard budget={budget} handleEdit={handleEditMock} />
      </MemoryRouter>
    );

  it('calculates spent, free balance, and displays the most recent expense', () => {
    useTransactionStore.mockReturnValue({ transactions: mockTransactions });
    renderComponent();

    // Capitalized category title
    expect(screen.getByText('Entertainment')).toBeInTheDocument();

    // Spent = 50 + 100 = 150 | Free = 500 - 150 = 350
    expect(screen.getByText(/150/)).toBeInTheDocument();
    expect(screen.getByText(/350/)).toBeInTheDocument();

    // Most recent expense is id: 102 ("Streaming Subscription")
    expect(screen.getByText('Streaming Subscription')).toBeInTheDocument();
    expect(screen.getByText('20 Aug 2026')).toBeInTheDocument();
    expect(screen.queryByText('Cinema Tickets')).not.toBeInTheDocument();
  });

  it('displays "No spending yet" when there are no matching expenses', () => {
    useTransactionStore.mockReturnValue({ transactions: [] });
    renderComponent();

    expect(screen.getByText('No spending yet')).toBeInTheDocument();
  });

  it('opens the menu and triggers delete flow with toast notification', () => {
    useTransactionStore.mockReturnValue({ transactions: [] });
    const { container } = renderComponent();

    // Click the 3-dots menu trigger
    const menuTrigger = container.querySelector('.cursor-pointer.relative');
    fireEvent.click(menuTrigger);

    // Click Delete Budget from the dropdown
    fireEvent.click(screen.getByText('Delete Budget'));
    expect(screen.getByTestId('delete-modal')).toBeInTheDocument();

    // Confirm deletion inside the modal
    fireEvent.click(screen.getByText('Yes, Confirm deletion'));

    expect(deleteBudgetMock).toHaveBeenCalledWith(1);
    expect(toast.success).toHaveBeenCalledWith('Budget deleted successfully');
  });

  it('calls handleEdit when Edit Budget is clicked', () => {
    useTransactionStore.mockReturnValue({ transactions: [] });
    const { container } = renderComponent();

    const menuTrigger = container.querySelector('.cursor-pointer.relative');
    fireEvent.click(menuTrigger);

    fireEvent.click(screen.getByText('Edit Budget'));
    expect(handleEditMock).toHaveBeenCalledWith(mockBudget);
  });
});