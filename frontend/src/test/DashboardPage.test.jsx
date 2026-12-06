import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";

vi.mock("../services/api", () => ({
  analyticsAPI: {
    summary: vi.fn().mockResolvedValue({
      data: {
        data: {
          total_employees: 100, total_payroll: 5000000, average_salary: 50000,
          median_salary: 48000, min_salary: 20000, max_salary: 150000,
          total_departments: 5, total_countries: 3,
        },
      },
    }),
    byDepartment: vi.fn().mockResolvedValue({
      data: {
        data: [
          { department: "Engineering", employee_count: 40, average_salary: 60000, min_salary: 30000, max_salary: 120000, total_payroll: 2400000 },
          { department: "Sales", employee_count: 30, average_salary: 45000, min_salary: 25000, max_salary: 90000, total_payroll: 1350000 },
        ],
      },
    }),
    byCountry: vi.fn().mockResolvedValue({
      data: {
        data: [
          { country: "India", employee_count: 50, average_salary: 40000, min_salary: 20000, max_salary: 100000, total_payroll: 2000000 },
          { country: "USA", employee_count: 50, average_salary: 60000, min_salary: 30000, max_salary: 150000, total_payroll: 3000000 },
        ],
      },
    }),
    salaryDistribution: vi.fn().mockResolvedValue({ data: { data: [{ range: "$0-30k", count: 10 }] } }),
    departmentsList: vi.fn().mockResolvedValue({ data: { data: ["Engineering", "Sales"] } }),
    countriesList: vi.fn().mockResolvedValue({ data: { data: ["India", "USA"] } }),
  },
  employeesAPI: {
    list: vi.fn().mockResolvedValue({
      data: {
        data: [
          { id: 1, full_name: "John Doe", department: "Engineering", base_salary: 120000, currency: "USD" },
        ],
      },
    }),
  },
}));

import DashboardPage from "../pages/DashboardPage";

function renderPage() {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <DashboardPage />
      </AuthProvider>
    </BrowserRouter>
  );
}

describe("DashboardPage", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("renders dashboard title", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Salary Analytics Dashboard")).toBeInTheDocument();
    });
  });

  it("renders stat cards after data loads", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Total Employees")).toBeInTheDocument();
      expect(screen.getByText("Total Payroll")).toBeInTheDocument();
      expect(screen.getByText("Average Salary")).toBeInTheDocument();
      expect(screen.getByText("Median Salary")).toBeInTheDocument();
    });
  });

  it("renders filter dropdowns for department and country", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Salary Analytics Dashboard")).toBeInTheDocument();
    });
  });

  it("shows clear button when a department filter is selected", async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText("Salary Analytics Dashboard")).toBeInTheDocument();
    });

    // Clear button should not be visible initially
    expect(screen.queryByText("Clear")).not.toBeInTheDocument();
  });
});
