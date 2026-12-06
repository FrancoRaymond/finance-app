import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import OverviewPots from "./OverviewPots";
import { usePotsStore } from "../../store/potsStore";
import { useTransactionStore } from "../../store/transactionStore";

vi.mock("../../assets/images/pots.svg", () => ({ default: "pots.svg" }));
vi.mock("../../store/potsStore", () => ({ usePotsStore: vi.fn() }));
vi.mock("../../store/transactionStore", () => ({ useTransactionStore: vi.fn() }));
vi.mock("../../utils/CurrencyFormatter", () => ({
  CurrencyFormatter: (val) => `$${Number(val).toFixed(2)}`,
}));

describe("OverviewPots", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows empty state when there are no pots", () => {
    usePotsStore.mockReturnValue({ pots: [] });
    useTransactionStore.mockReturnValue({ transactions: [] });

    render(
      <MemoryRouter>
        <OverviewPots />
      </MemoryRouter>
    );

    expect(screen.getByText(/no pots yet/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /see details/i })).toHaveAttribute("href", "/pots");
  });

  it("calculates net saved amount from matching negative transactions and caps preview at 4 pots", () => {
    usePotsStore.mockReturnValue({
      pots: [
        { id: "1", name: "Savings", amount: "500", theme: "#277C78" },
        { id: "2", name: "Vacation", amount: "300", theme: "#82C9D7" },
        { id: "3", name: "Emergency", amount: "200", theme: "#F2CDAC" },
        { id: "4", name: "Gadgets", amount: "150", theme: "#626070" },
        { id: "5", name: "Extra Pot", amount: "999", theme: "#C94736" },
      ],
    });

    useTransactionStore.mockReturnValue({
      transactions: [
        { id: "t1", category: "savings", amount: "-100" },    
        { id: "t2", category: "VACATION", amount: "-50" },  
        { id: "t3", category: "Dining", amount: "-200" },   
        { id: "t4", category: "Savings", amount: "+300" },    
      ],
    });

    render(
      <MemoryRouter>
        <OverviewPots />
      </MemoryRouter>
    );

    expect(screen.getByText("$1999.00")).toBeInTheDocument();

    expect(screen.getByText("Savings")).toBeInTheDocument();
    expect(screen.getByText("Gadgets")).toBeInTheDocument();
    expect(screen.queryByText("Extra Pot")).not.toBeInTheDocument();
  });
});