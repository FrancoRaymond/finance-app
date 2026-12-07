import { describe, it, expect, vi, beforeEach } from 'vitest';
import toast from 'react-hot-toast';
import { usePotsStore } from './potsStore';

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
  },
}));

describe('usePotsStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    usePotsStore.setState({ pots: [] });
    localStorage.clear();
  });

  it('initializes with an empty pots array', () => {
    expect(usePotsStore.getState().pots).toEqual([]);
  });

  it('prepends a new pot to the start of pots', () => {
    const potOne = { id: '1', name: 'Savings', amount: 1000, target: 5000 };
    const potTwo = { id: '2', name: 'Vacation', amount: 250, target: 2000 };

    usePotsStore.getState().addPot(potOne);
    usePotsStore.getState().addPot(potTwo);

    expect(usePotsStore.getState().pots).toEqual([potTwo, potOne]);
  });

  it('deletes a pot by id and triggers a success toast', () => {
    const potOne = { id: '1', name: 'Savings', amount: 1000 };
    const potTwo = { id: '2', name: 'Vacation', amount: 250 };

    usePotsStore.setState({ pots: [potOne, potTwo] });
    usePotsStore.getState().deletePot('1');

    expect(usePotsStore.getState().pots).toEqual([potTwo]);
    expect(toast.success).toHaveBeenCalledTimes(1);
    expect(toast.success).toHaveBeenCalledWith('Savings deleted successfully');
  });

  it('adds funds to an existing pot', () => {
    const potOne = { id: '1', name: 'Savings', amount: 1000 };
    const potTwo = { id: '2', name: 'Vacation', amount: 250 };

    usePotsStore.setState({ pots: [potOne, potTwo] });
    usePotsStore.getState().addToPot('1', 500);

    expect(usePotsStore.getState().pots[0].amount).toBe(1500);
    expect(usePotsStore.getState().pots[1].amount).toBe(250);
  });

  it('edits pot metadata without overwriting untouched fields', () => {
    const potOne = { id: '1', name: 'Savings', amount: 1000, theme: '#277C78' };

    usePotsStore.setState({ pots: [potOne] });
    usePotsStore.getState().editPot('1', { name: 'Emergency Fund', target: 10000 });

    expect(usePotsStore.getState().pots[0]).toEqual({
      id: '1',
      name: 'Emergency Fund',
      amount: 1000,
      theme: '#277C78',
      target: 10000,
    });
  });

  it('withdraws funds from a pot and shows a success toast', () => {
    const potOne = { id: '1', name: 'Savings', amount: 1000 };

    usePotsStore.setState({ pots: [potOne] });
    usePotsStore.getState().withdrawFromPot('1', 300);

    expect(usePotsStore.getState().pots[0].amount).toBe(700);
    expect(toast.success).toHaveBeenCalledWith('R300 withdrawn from Savings.');
  });

  it('clamps pot amount at 0 when withdrawing more than the balance', () => {
    const potOne = { id: '1', name: 'Savings', amount: 200 };

    usePotsStore.setState({ pots: [potOne] });
    usePotsStore.getState().withdrawFromPot('1', 500);

    expect(usePotsStore.getState().pots[0].amount).toBe(0);
    expect(toast.success).toHaveBeenCalledWith('R500 withdrawn from Savings.');
  });

  it('persists pots to localStorage under "pots-storage"', () => {
    const potOne = { id: '1', name: 'Savings', amount: 1000 };

    usePotsStore.getState().addPot(potOne);

    const raw = localStorage.getItem('pots-storage');
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw).state.pots).toEqual([potOne]);
  });
});