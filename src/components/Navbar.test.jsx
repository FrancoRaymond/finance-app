import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import Navbar from "./Navbar";

// Mock SVG asset imports
vi.mock("../assets/images/home.svg", () => ({ default: "home.svg" }));
vi.mock("../assets/images/transactions.svg", () => ({ default: "transactions.svg" }));
vi.mock("../assets/images/budget.svg", () => ({ default: "budget.svg" }));
vi.mock("../assets/images/pots.svg", () => ({ default: "pots.svg" }));
vi.mock("../assets/images/bills.svg", () => ({ default: "bills.svg" }));
vi.mock("../assets/images/arrow.svg", () => ({ default: "arrow.svg" }));

describe("Navbar", () => {
  let observeMock;
  let disconnectMock;
  let resizeCallback;
  let setNavWidth;

  beforeEach(() => {
    setNavWidth = vi.fn();
    observeMock = vi.fn();
    disconnectMock = vi.fn();

    // Mock ResizeObserver for jsdom / test environments
    globalThis.ResizeObserver = vi.fn(function (cb) {
      resizeCallback = cb;
      this.observe = observeMock;
      this.disconnect = disconnectMock;
      this.unobserve = vi.fn();
    });

    // Default to desktop width
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      configurable: true,
      value: 1280,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  const renderNavbar = (initialPath = "/") => {
    return render(
      <MemoryRouter initialEntries={[initialPath]}>
        <Navbar setNavWidth={setNavWidth} />
      </MemoryRouter>
    );
  };

  it("renders all navigation links with correct paths", () => {
    renderNavbar("/");

    expect(screen.getByRole("link", { name: /overview/i })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: /transactions/i })).toHaveAttribute(
      "href",
      "/transactions"
    );
    expect(screen.getByRole("link", { name: /budgets/i })).toHaveAttribute("href", "/budgets");
    expect(screen.getByRole("link", { name: /pots/i })).toHaveAttribute("href", "/pots");
    expect(screen.getByRole("link", { name: /recurring bills/i })).toHaveAttribute(
      "href",
      "/recurringbills"
    );
  });

  it("applies activeLink class only to the link matching the current route", () => {
    renderNavbar("/budgets");

    const budgetsLink = screen.getByRole("link", { name: /budgets/i });
    const overviewLink = screen.getByRole("link", { name: /overview/i });

    expect(budgetsLink).toHaveClass("activeLink");
    expect(budgetsLink).not.toHaveClass("border-transparent");

    expect(overviewLink).toHaveClass("border-transparent");
    expect(overviewLink).not.toHaveClass("activeLink");
  });

  it("toggles minimized state when Minimize Menu button is clicked", () => {
    const { container } = renderNavbar("/");
    const rootDiv = container.firstChild;
    const toggleButton = screen.getByRole("button", { name: /minimize menu/i });

    expect(rootDiv).toHaveClass("md:w-64");
    expect(rootDiv).not.toHaveClass("md:w-[4.5rem]");

    fireEvent.click(toggleButton);
    expect(rootDiv).toHaveClass("md:w-[4.5rem]");

    fireEvent.click(toggleButton);
    expect(rootDiv).toHaveClass("md:w-64");
  });

  it("automatically un-minimizes if window width drops below 768px", () => {
    const { container } = renderNavbar("/");
    const rootDiv = container.firstChild;
    const toggleButton = screen.getByRole("button", { name: /minimize menu/i });

    fireEvent.click(toggleButton);
    expect(rootDiv).toHaveClass("md:w-[4.5rem]");

  
    act(() => {
      window.innerWidth = 500;
      window.dispatchEvent(new Event("resize"));
    });

    expect(rootDiv).toHaveClass("md:w-64");
  });

  it("reports width via ResizeObserver and disconnects on unmount", () => {
    const { unmount } = renderNavbar("/");

    expect(observeMock).toHaveBeenCalledTimes(1);

    act(() => {
      resizeCallback?.([{ contentRect: { width: 256 } }]);
    });

    expect(setNavWidth).toHaveBeenCalledWith(256);

    unmount();
    expect(disconnectMock).toHaveBeenCalledTimes(1);
  });
});