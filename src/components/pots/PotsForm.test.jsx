import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import PotsForm from './PotsForm';
import { usePotsStore } from '../../store/potsStore';
import toast from 'react-hot-toast';

vi.mock('../../store/potsStore', () => ({
  usePotsStore: vi.fn(),
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('../NameInput', () => ({
  default: ({ formData, handleInputChanges }) => (
    <input
      id="name"
      name="name"
      value={formData.name}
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

describe('PotsForm', () => {
  const existingPots = [
    { id: 1, name: 'Vacation', amount: 2000, theme: '#277C78' },
  ];

  const addPotMock = vi.fn();
  const editPotMock = vi.fn();
  const setShowPotFormMock = vi.fn();
  const setEditingPotMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    usePotsStore.mockReturnValue({
      pots: existingPots,
      addPot: addPotMock,
      editPot: editPotMock,
    });
  });

  const renderComponent = (editingPot = null) =>
    render(
      <PotsForm
        setShowPotForm={setShowPotFormMock}
        editingPot={editingPot}
        setEditingPot={setEditingPotMock}
      />
    );

  it('adds a new valid pot, shows success toast, and closes the form', () => {
    renderComponent();

    fireEvent.change(screen.getByLabelText('Pot Name'), {
      target: { name: 'name', value: 'New Laptop' },
    });
    fireEvent.change(screen.getByLabelText('Maximum spend'), {
      target: { name: 'amount', value: '1500.5' },
    });
    fireEvent.change(screen.getByLabelText('Theme'), {
      target: { name: 'theme', value: '#82C9D7' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(addPotMock).toHaveBeenCalledWith({
      id: expect.any(Number),
      name: 'New Laptop',
      amount: 1500.5,
      theme: '#82C9D7',
    });
    expect(toast.success).toHaveBeenCalledWith('New Laptop added successfully');
    expect(setShowPotFormMock).toHaveBeenCalledWith(false);
  });

  it('blocks creation and shows error toast when theme is already used', () => {
    renderComponent();

    fireEvent.change(screen.getByLabelText('Pot Name'), {
      target: { name: 'name', value: 'Emergency Fund' },
    });
    fireEvent.change(screen.getByLabelText('Maximum spend'), {
      target: { name: 'amount', value: '1000' },
    });
    fireEvent.change(screen.getByLabelText('Theme'), {
      target: { name: 'theme', value: '#277C78' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(toast.error).toHaveBeenCalledWith(
      'The theme "#277C78" is already used. Please choose a different one.'
    );
    expect(addPotMock).not.toHaveBeenCalled();
    expect(setShowPotFormMock).not.toHaveBeenCalled();
  });

  it('blocks creation and shows error toast when pot name already exists (case-insensitive)', () => {
    renderComponent();

    fireEvent.change(screen.getByLabelText('Pot Name'), {
      target: { name: 'name', value: 'vacation' },
    });
    fireEvent.change(screen.getByLabelText('Maximum spend'), {
      target: { name: 'amount', value: '2500' },
    });
    fireEvent.change(screen.getByLabelText('Theme'), {
      target: { name: 'theme', value: '#F2CDAC' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(toast.error).toHaveBeenCalledWith(
      'The pot name "vacation" already exists. Please choose a different one.'
    );
    expect(addPotMock).not.toHaveBeenCalled();
    expect(setShowPotFormMock).not.toHaveBeenCalled();
  });

  it('populates fields when editingPot is provided and calls editPot on submit', () => {
    const potToEdit = {
      id: 1,
      name: 'Vacation',
      amount: 2000,
      theme: '#277C78',
    };

    renderComponent(potToEdit);

    expect(screen.getByLabelText('Pot Name')).toHaveValue('Vacation');
    expect(screen.getByLabelText('Maximum spend')).toHaveValue(2000);
    expect(screen.getByLabelText('Theme')).toHaveValue('#277C78');

    fireEvent.change(screen.getByLabelText('Maximum spend'), {
      target: { name: 'amount', value: '3000' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Update' }));

    expect(editPotMock).toHaveBeenCalledWith(1, {
      id: 1,
      name: 'Vacation',
      amount: 3000,
      theme: '#277C78',
    });
    expect(toast.success).toHaveBeenCalledWith('pot updated successfully');
    expect(setEditingPotMock).toHaveBeenCalledWith(null);
    expect(setShowPotFormMock).toHaveBeenCalledWith(false);
  });

  it('closes the form and clears editingPot when close button is clicked', () => {
    renderComponent(existingPots[0]);

    const closeButton = screen.getAllByRole('button')[0];
    fireEvent.click(closeButton);

    expect(setShowPotFormMock).toHaveBeenCalledWith(false);
    expect(setEditingPotMock).toHaveBeenCalledWith(null);
  });
});