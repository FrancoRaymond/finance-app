import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import PotCard from './PotCard';
import { useTransactionStore } from '../../store/transactionStore';
import { usePotsStore } from '../../store/potsStore';
import toast from 'react-hot-toast';


vi.mock('../../store/transactionStore', () => ({
  useTransactionStore: vi.fn(),
}));

vi.mock('../../store/potsStore', () => ({
  usePotsStore: vi.fn(),
}));


vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
  },
}));


vi.mock('../EditAndDelete', () => ({
  default: ({ handleDeleteClick, handleEdit, data }) => (
    <div>
      <button onClick={() => handleEdit(data)}>Edit pot</button>
      <button onClick={() => handleDeleteClick(data.id)}>Delete pot</button>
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

describe('PotCard', () => {
  const samplePot = {
    id: 7,
    name: 'Holiday',
    amount: 1000,
    theme: '#277C78',
  };

  const sampleTransactions = [
    { id: 1, category: 'holiday', amount: '-150.00' },
    { id: 2, category: 'Holiday', amount: '-100.00' },
    { id: 3, category: 'Holiday', amount: '+500.00' }, 
    { id: 4, category: 'Groceries', amount: '-200.00' }, 
  ];

  const deletePotMock = vi.fn();
  const handleEditMock = vi.fn();
  const setPotToEditIdMock = vi.fn();
  const setShowAddMoneyOrWithdrawModalMock = vi.fn();
  const setActionTypeMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    usePotsStore.mockReturnValue({ deletePot: deletePotMock });
    useTransactionStore.mockReturnValue({ transactions: sampleTransactions });
  });

  const renderComponent = (pot = samplePot) =>
    render(
      <PotCard
        pot={pot}
        handleEdit={handleEditMock}
        setPotToEditId={setPotToEditIdMock}
        setShowAddMoneyOrWithdrawModal={setShowAddMoneyOrWithdrawModalMock}
        setActionType={setActionTypeMock}
      />
    );

  it('renders pot details, calculates total spent, and formats percentage to 2 decimals', () => {
    renderComponent();

    expect(screen.getByText('Holiday')).toBeInTheDocument();
    
    expect(screen.getByText(/250/)).toBeInTheDocument();
    expect(screen.getByText('25.00%')).toBeInTheDocument();

    expect(screen.getByText(/Target of.*1[\s,.\u00a0]*000/)).toBeInTheDocument();
  });

  it('triggers add money modal state when "+ Add Money" is clicked', () => {
    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: '+ Add Money' }));

    expect(setPotToEditIdMock).toHaveBeenCalledWith(7);
    expect(setActionTypeMock).toHaveBeenCalledWith('add');
    expect(setShowAddMoneyOrWithdrawModalMock).toHaveBeenCalledWith(true);
  });

  it('triggers withdraw modal state when "Withdraw" is clicked', () => {
    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'Withdraw' }));

    expect(setPotToEditIdMock).toHaveBeenCalledWith(7);
    expect(setActionTypeMock).toHaveBeenCalledWith('withdraw');
    expect(setShowAddMoneyOrWithdrawModalMock).toHaveBeenCalledWith(true);
  });

  it('opens menu and deletes the pot after confirmation', () => {
    const { container } = renderComponent();

    const menuTrigger = container.querySelector('.cursor-pointer.relative');
    fireEvent.click(menuTrigger);

    fireEvent.click(screen.getByText('Delete pot'));
    expect(screen.getByTestId('delete-modal')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Yes, Confirm deletion'));

    expect(deletePotMock).toHaveBeenCalledWith(7);
    expect(toast.success).toHaveBeenCalledWith('pot deleted successfully');
  });

  it('calls handleEdit when "Edit pot" is clicked from the menu', () => {
    const { container } = renderComponent();

    const menuTrigger = container.querySelector('.cursor-pointer.relative');
    fireEvent.click(menuTrigger);

    fireEvent.click(screen.getByText('Edit pot'));
    expect(handleEditMock).toHaveBeenCalledWith(samplePot);
  });
});