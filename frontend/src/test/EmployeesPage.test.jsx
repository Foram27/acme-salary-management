import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";

vi.mock("../services/api", () => ({
  employeesAPI: {
    list: vi.fn().mockResolvedValue({
      data: { data: [], meta: { current_page: 1, per_page: 25, total_count: 0 } },
    }),
    delete: vi.fn().mockResolvedValue({}),
    export: vi.fn().mockResolvedValue({ data: new Blob() }),
  },
  analyticsAPI: {
    departmentsList: vi.fn().mockResolvedValue({ data: { data: ["Engineering", "Sales"] } }),
    countriesList: vi.fn().mockResolvedValue({ data: { data: ["India", "USA"] } }),
  },
}));

import EmployeesPage from "../pages/EmployeesPage";

function renderPage() {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <EmployeesPage />
      </AuthProvider>
    </BrowserRouter>
  );
}

describe("EmployeesPage", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("renders page title and action buttons", () => {
    renderPage();
    expect(screen.getByText("Employees")).toBeInTheDocument();
    expect(screen.getByText("Export CSV")).toBeInTheDocument();
    expect(screen.getByText("Add Employee")).toBeInTheDocument();
  });

  it("renders search input and filter dropdowns", () => {
    renderPage();
    expect(screen.getByPlaceholderText("Search by name or email...")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Min salary")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Max salary")).toBeInTheDocument();
  });

  it("debounces salary input instead of firing on every keystroke", async () => {
    const { employeesAPI } = await import("../services/api");
    renderPage();

    const minInput = screen.getByPlaceholderText("Min salary");
    const callsBefore = employeesAPI.list.mock.calls.length;

    fireEvent.change(minInput, { target: { value: "5" } });
    fireEvent.change(minInput, { target: { value: "50" } });
    fireEvent.change(minInput, { target: { value: "500" } });

    // Should not fire immediately for each keystroke
    const callsAfterTyping = employeesAPI.list.mock.calls.length;
    expect(callsAfterTyping - callsBefore).toBeLessThanOrEqual(1);
  });

  it("shows clear button when filters are active and resets on click", async () => {
    renderPage();
    const searchInput = screen.getByPlaceholderText("Search by name or email...");

    fireEvent.change(searchInput, { target: { value: "john" } });

    await waitFor(() => {
      expect(screen.getByText("Clear")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText("Clear"));

    await waitFor(() => {
      expect(searchInput.value).toBe("");
    });
  });
});
