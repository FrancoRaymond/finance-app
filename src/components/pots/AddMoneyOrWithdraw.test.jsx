import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AddMoneyOrWithdraw from './AddMoneyOrWithdraw';
import { usePotsStore } from '../../store/potsStore';
import toast from 'react-hot-toast';

vi.mock('../../store/potsStore', () => ({
  usePotsStore: vi.fn(),
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
  },
}));

describe('AddMoneyOrWithdraw', () => {
  const samplePot = {
    id: 10,
    name: 'Emergency Fund',
    amount: 1000,
    theme: '#277C78',
  };

  const addToPotMock = vi.fn();
  const withdrawFromPotMock = vi.fn();
  const setActionTypeMock = vi.fn();
  const setShowAddMoneyOrWithdrawModalMock = vi.fn();
  const setPotToEditIdMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    usePotsStore.mockReturnValue({
      pots: [samplePot],
      addToPot: addToPotMock,
      withdrawFromPot: withdrawFromPotMock,
    });
  });

  const renderComponent = (actionType = 'add') =>
    render(
      <AddMoneyOrWithdraw
        actionType={actionType}
        setActionType={setActionTypeMock}
        setShowAddMoneyOrWithdrawModal={setShowAddMoneyOrWithdrawModalMock}
        potToEditId={samplePot.id}
        setPotToEditId={setPotToEditIdMock}
      />
    );

  it('updates preview amount and percentage as user types an amount to add', () => {
    renderComponent('add');

    expect(screen.getByText("Add to 'Emergency Fund'")).toBeInTheDocument();
    expect(screen.getByText('Target of R1000')).toBeInTheDocument();

    const input = screen.getByLabelText('Amount to add');
    fireEvent.change(input, { target: { value: '250' } });

    expect(screen.getByText('R1250')).toBeInTheDocument();
    expect(screen.getByText('25%')).toBeInTheDocument();
  });

  it('adds money to the pot, shows toast, and resets modal state on submit', () => {
    renderComponent('add');

    fireEvent.change(screen.getByLabelText('Amount to add'), {
      target: { value: '300' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm addition' }));

    expect(addToPotMock).toHaveBeenCalledWith(10, 300);
    expect(toast.success).toHaveBeenCalledWith('R300 added successfully');
    expect(setShowAddMoneyOrWithdrawModalMock).toHaveBeenCalledWith(false);
    expect(setActionTypeMock).toHaveBeenCalledWith('');
    expect(setPotToEditIdMock).toHaveBeenCalledWith(null);
  });

  it('withdraws money from the pot, updates preview, and shows toast', () => {
    renderComponent('withdraw');

    expect(screen.getByText("Withdraw from 'Emergency Fund'")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Amount to widthdraw'), {
      target: { value: '400' },
    });

    expect(screen.getByText('R600')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Confirm withdrawal' }));

    expect(withdrawFromPotMock).toHaveBeenCalledWith(10, 400);
    expect(toast.success).toHaveBeenCalledWith('R400 withdrawn successfully');
    expect(setShowAddMoneyOrWithdrawModalMock).toHaveBeenCalledWith(false);
    expect(setActionTypeMock).toHaveBeenCalledWith('');
    expect(setPotToEditIdMock).toHaveBeenCalledWith(null);
  });

  it('does not submit when amount is zero or negative', () => {
    renderComponent('add');

    fireEvent.change(screen.getByLabelText('Amount to add'), {
      target: { value: '0' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm addition' }));

    expect(addToPotMock).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
    expect(setShowAddMoneyOrWithdrawModalMock).not.toHaveBeenCalled();
  });

  it('resets state and closes modal when close button is clicked', () => {
    renderComponent('add');

    const closeButton = screen.getAllByRole('button')[0];
    fireEvent.click(closeButton);

    expect(setShowAddMoneyOrWithdrawModalMock).toHaveBeenCalledWith(false);
    expect(setActionTypeMock).toHaveBeenCalledWith('');
    expect(setPotToEditIdMock).toHaveBeenCalledWith(null);
  });
});