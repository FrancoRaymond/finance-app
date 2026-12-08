import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import toast from 'react-hot-toast';
import { useTransactionStore } from '../../store/transactionStore';
import TransactionForm from './TransactionForm';

vi.mock('../../store/transactionStore', () => ({
  useTransactionStore: vi.fn(),
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
  },
}));

vi.mock('../../assets/images/icon-close.svg', () => ({ default: 'close-icon.svg' }));
vi.mock('../../assets/images/Logo-1.jpg', () => ({ default: 'logo-1.jpg' }));
vi.mock('../../assets/images/Logo-3.jpg', () => ({ default: 'logo-3.jpg' }));
vi.mock('../../assets/images/Logo-4.jpg', () => ({ default: 'logo-4.jpg' }));
vi.mock('../../assets/images/Logo-5.jpg', () => ({ default: 'logo-5.jpg' }));
vi.mock('../../assets/images/Logo-6.jpg', () => ({ default: 'logo-6.jpg' }));
vi.mock('../../assets/images/Logo-7.jpg', () => ({ default: 'logo-7.jpg' }));
vi.mock('../../assets/images/Logo-8.jpg', () => ({ default: 'logo-8.jpg' }));
vi.mock('../../assets/images/Logo-9.jpg', () => ({ default: 'logo-9.jpg' }));
vi.mock('../../assets/images/Logo-10.jpg', () => ({ default: 'logo-10.jpg' }));
vi.mock('../../assets/images/Logo-11.jpg', () => ({ default: 'logo-11.jpg' }));
vi.mock('../../assets/images/Logo-12.jpg', () => ({ default: 'logo-12.jpg' }));
vi.mock('../../assets/images/logo-13.jpg', () => ({ default: 'logo-13.jpg' }));

vi.mock('../NameInput', () => ({
  default: ({ placeholder, formData, handleInputChanges, maxLength }) => (
    <input
      aria-label="Transaction name"
      name="name"
      placeholder={placeholder}
      maxLength={maxLength}
      value={formData.name}
      onChange={handleInputChanges}
    />
  ),
}));

vi.mock('../CategoryInput', () => ({
  default: ({ formData, handleInputChanges }) => (
    <select
      aria-label="Category"
      name="category"
      value={formData}
      onChange={handleInputChanges}
    >
      <option value="">Select category</option>
      <option value="Bills">Bills</option>
      <option value="Groceries">Groceries</option>
      <option value="Income">Income</option>
    </select>
  ),
}));

vi.mock('../AmountInput', () => ({
  default: ({ type, formData, handleInputChanges }) => (
    <input
      aria-label="Amount"
      type={type}
      name="amount"
      value={formData.amount}
      onChange={handleInputChanges}
    />
  ),
}));

describe('TransactionForm', () => {
  const mockAddTransaction = vi.fn();
  const mockSetShowTransactionForm = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-07T12:00:00Z'));
    useTransactionStore.mockReturnValue({ addTransaction: mockAddTransaction });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders form fields and updates character counter', () => {
    render(<TransactionForm setShowTransactionForm={mockSetShowTransactionForm} />);

    expect(screen.getByText('Add new Transaction')).toBeInTheDocument();
    expect(screen.getByText('30 Characters left')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Transaction name'), {
      target: { name: 'name', value: 'Urban Studios' },
    });

    expect(screen.getByText('17 Characters left')).toBeInTheDocument();
  });

  it('closes the modal when the close button is clicked', () => {
    render(<TransactionForm setShowTransactionForm={mockSetShowTransactionForm} />);

    const closeButton = screen.getAllByRole('button')[0];
    fireEvent.click(closeButton);

    expect(mockSetShowTransactionForm).toHaveBeenCalledWith(false);
  });

  it('shows validation error when amount does not start with + or - or is non-numeric', () => {
    render(<TransactionForm setShowTransactionForm={mockSetShowTransactionForm} />);

    fireEvent.change(screen.getByLabelText('Transaction name'), {
      target: { name: 'name', value: 'Coffee' },
    });
    fireEvent.change(screen.getByLabelText('Transaction Date'), {
      target: { name: 'date', value: '2026-12-07' },
    });
    fireEvent.change(screen.getByLabelText('Category'), {
      target: { name: 'category', value: 'Groceries' },
    });

    fireEvent.change(screen.getByLabelText('Amount'), {
      target: { name: 'amount', value: '25.00' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(
      screen.getByText(/please start with \+ or - to indicate credit or derbit/i)
    ).toBeInTheDocument();
    expect(mockAddTransaction).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Amount'), {
      target: { name: 'amount', value: '+abc' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(
      screen.getByText(/please start with \+ or - to indicate credit or derbit/i)
    ).toBeInTheDocument();
    expect(mockAddTransaction).not.toHaveBeenCalled();
  });

  it('submits valid transaction, triggers toast, and closes modal', () => {
    render(<TransactionForm setShowTransactionForm={mockSetShowTransactionForm} />);

    fireEvent.change(screen.getByLabelText('Transaction name'), {
      target: { name: 'name', value: 'Internet Bill' },
    });
    fireEvent.change(screen.getByLabelText('Transaction Date'), {
      target: { name: 'date', value: '2026-12-07' },
    });
    fireEvent.change(screen.getByLabelText('Category'), {
      target: { name: 'category', value: 'Bills' },
    });
    fireEvent.change(screen.getByLabelText('Amount'), {
      target: { name: 'amount', value: '  -99.50  ' },
    });
    fireEvent.click(screen.getByLabelText('Recurring'));

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(mockAddTransaction).toHaveBeenCalledTimes(1);
    expect(mockAddTransaction).toHaveBeenCalledWith(
      expect.objectContaining({
        id: Date.now(),
        name: 'Internet Bill',
        date: '2026-12-07',
        category: 'Bills',
        amount: '-99.50',
        recurring: true,
        image: expect.any(String),
      })
    );
    expect(toast.success).toHaveBeenCalledWith('Internet Bill added succesfully');
    expect(mockSetShowTransactionForm).toHaveBeenCalledWith(false);
  });
});