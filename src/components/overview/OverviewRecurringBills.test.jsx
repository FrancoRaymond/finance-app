import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import OverviewRecurringBills from "./OverviewRecurringBills";
import { useRecurringBillsStore } from "../../store/recurringBillsStore";

vi.mock("../../store/recurringBillsStore", () => ({
  useRecurringBillsStore: vi.fn(),
}));

vi.mock("../../utils/CurrencyFormatter", () => ({
  CurrencyFormatter: (val) => `$${Number(val).toFixed(2)}`,
}));

describe("OverviewRecurringBills", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () =>
    render(
      <MemoryRouter>
        <OverviewRecurringBills />
      </MemoryRouter>
    );

  it("shows empty state when there are no recurring bills", () => {
    useRecurringBillsStore.mockReturnValue({
      sortedBills: [{ id: "1", recurring: false, amount: "-20" }],
      getPaidBills: () => [],
      getUpcomingBills: () => [],
      getDueSoonBills: () => [],
    });

    renderComponent();

    expect(screen.getByText(/no recurring transactions yet/i)).toBeInTheDocument();
    expect(screen.queryByText(/paid bills/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /see details/i })).toHaveAttribute(
      "href",
      "/recurringbills"
    );
  });

  it("calculates and renders Paid Bills, Total Upcoming, and Due Soon totals", () => {
    useRecurringBillsStore.mockReturnValue({
      sortedBills: [{ id: "1", recurring: true, amount: "-100" }],
      getPaidBills: () => [{ amount: "-100" }, { amount: "-50.5" }],
      getUpcomingBills: () => [{ amount: "-200" }, { amount: "-75" }],
      getDueSoonBills: () => [{ amount: "-40" }],
    });

    renderComponent();

    expect(screen.getByText("Paid Bills").nextSibling).toHaveTextContent("$150.50");
    expect(screen.getByText("Total Upcoming").nextSibling).toHaveTextContent("$275.00");
    expect(screen.getByText("Due Soon").nextSibling).toHaveTextContent("$40.00");
  });
});