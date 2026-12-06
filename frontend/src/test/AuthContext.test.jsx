import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthProvider, useAuth } from "../context/AuthContext";

// Helper component to access auth context values
function AuthDisplay() {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  return (
    <div>
      <span data-testid="user-status">{user ? "logged-in" : "logged-out"}</span>
      {user && <span data-testid="user-email">{user.email}</span>}
    </div>
  );
}

describe("AuthContext", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows logged-out state when no token exists", () => {
    render(
      <AuthProvider>
        <AuthDisplay />
      </AuthProvider>
    );
    expect(screen.getByTestId("user-status").textContent).toBe("logged-out");
  });

  it("restores user from localStorage on mount", () => {
    const mockUser = { id: 1, email: "hr@acme.com", name: "HR Manager", role: "hr_manager" };
    localStorage.setItem("token", "fake-jwt");
    localStorage.setItem("user", JSON.stringify(mockUser));

    render(
      <AuthProvider>
        <AuthDisplay />
      </AuthProvider>
    );
    expect(screen.getByTestId("user-status").textContent).toBe("logged-in");
    expect(screen.getByTestId("user-email").textContent).toBe("hr@acme.com");
  });

  it("throws error when useAuth is used outside AuthProvider", () => {
    // Suppress console.error for this test since React logs the error
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<AuthDisplay />)).toThrow(
      "useAuth must be used within an AuthProvider"
    );
    consoleSpy.mockRestore();
  });
});
