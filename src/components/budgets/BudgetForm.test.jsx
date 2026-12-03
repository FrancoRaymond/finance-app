import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import BudgetForm from './BudgetForm';
import { useBudgetsStore } from '../../store/budgetsStore';
import toast from 'react-hot-toast';


vi.mock('../../store/budgetsStore', () => ({
  useBudgetsStore: vi.fn(),
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('../CategoryInput', () => ({
  default: ({ formData, handleInputChanges }) => (
    <input
      id="category"
      name="category"
      value={formData.category}
      onChange={handleInputChanges}
    />
  ),
}));

vi.mock('../AmountInput', () => ({
  default: ({ formData, handleInputChanges }) => (
    <input
      id="amount"
      name="amount"
      type="number"
      value={formData.amount}
      onChange={handleInputChanges}
    />
  ),
}));

vi.mock('../ThemeInput', () => ({
  default: ({ formData, handleInputChanges }) => (
    <input
      id="theme"
      name="theme"
      value={formData.theme}
      onChange={handleInputChanges}
    />
  ),
}));

describe('BudgetForm', () => {
  const existingBudgets = [
    { id: 1, category: 'Groceries', amount: 400, theme: '#277C78' },
  ];

  const addBudgetMock = vi.fn();
  const editBudgetMock = vi.fn();
  const setShowBudgetFormMock = vi.fn();
  const setEditingBudgetMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useBudgetsStore.mockReturnValue({
      budgets: existingBudgets,
      addBudget: addBudgetMock,
      editBudget: editBudgetMock,
    });
  });

  const renderComponent = (editingBudget = null) =>
    render(
      <BudgetForm
        setShowBudgetForm={setShowBudgetFormMock}
        setEditingBudget={setEditingBudgetMock}
        editingBudget={editingBudget}
      />
    );

  it('submits a new valid budget, shows success toast, and closes form', () => {
    renderComponent();

    fireEvent.change(screen.getByLabelText('Category'), {
      target: { name: 'category', value: 'Entertainment' },
    });
    fireEvent.change(screen.getByLabelText('Maximum spend'), {
      target: { name: 'amount', value: '250.5' },
    });
    fireEvent.change(screen.getByLabelText('Theme'), {
      target: { name: 'theme', value: '#82C9D7' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(addBudgetMock).toHaveBeenCalledWith({
      id: expect.any(Number),
      category: 'Entertainment',
      amount: 250.5,
      theme: '#82C9D7',
    });
    expect(toast.success).toHaveBeenCalledWith('Entertainment budget added successfully');
    expect(setEditingBudgetMock).toHaveBeenCalledWith(null);
    expect(setShowBudgetFormMock).toHaveBeenCalledWith(false);
  });

  it('shows error toast and blocks submission if theme is already used', () => {
    renderComponent();

    fireEvent.change(screen.getByLabelText('Category'), {
      target: { name: 'category', value: 'Dining Out' },
    });
    fireEvent.change(screen.getByLabelText('Maximum spend'), {
      target: { name: 'amount', value: '150' },
    });
    fireEvent.change(screen.getByLabelText('Theme'), {
      target: { name: 'theme', value: '#277C78' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(toast.error).toHaveBeenCalledWith(
      'Theme already used — please select a different one.'
    );
    expect(addBudgetMock).not.toHaveBeenCalled();
    expect(setShowBudgetFormMock).not.toHaveBeenCalled();
  });

  it('shows error toast and blocks submission if category already exists (case-insensitive)', () => {
    renderComponent();

    fireEvent.change(screen.getByLabelText('Category'), {
      target: { name: 'category', value: 'groceries' }, 
    });
    fireEvent.change(screen.getByLabelText('Maximum spend'), {
      target: { name: 'amount', value: '300' },
    });
    fireEvent.change(screen.getByLabelText('Theme'), {
      target: { name: 'theme', value: '#F2CDAC' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(toast.error).toHaveBeenCalledWith(
      'The category "groceries" already exists. Please choose a different one.'
    );
    expect(addBudgetMock).not.toHaveBeenCalled();
    expect(setShowBudgetFormMock).not.toHaveBeenCalled();
  });

  it('prefills fields when editingBudget is passed and calls editBudget on submit', () => {
    const budgetToEdit = {
      id: 1,
      category: 'Groceries',
      amount: 400,
      theme: '#277C78',
    };

    renderComponent(budgetToEdit);

    expect(screen.getByLabelText('Category')).toHaveValue('Groceries');
    expect(screen.getByLabelText('Maximum spend')).toHaveValue(400);
    expect(screen.getByLabelText('Theme')).toHaveValue('#277C78');

    fireEvent.change(screen.getByLabelText('Maximum spend'), {
      target: { name: 'amount', value: '550' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Update' }));

    expect(editBudgetMock).toHaveBeenCalledWith(1, {
      id: 1,
      category: 'Groceries',
      amount: 550,
      theme: '#277C78',
    });
    expect(toast.success).toHaveBeenCalledWith('Groceries budget updated successfully');
    expect(setEditingBudgetMock).toHaveBeenCalledWith(null);
    expect(setShowBudgetFormMock).toHaveBeenCalledWith(false);
  });

  it('closes the modal and resets editingBudget when close button is clicked', () => {
    renderComponent(existingBudgets[0]);

    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[0]);

    expect(setShowBudgetFormMock).toHaveBeenCalledWith(false);
    expect(setEditingBudgetMock).toHaveBeenCalledWith(null);
  });
});