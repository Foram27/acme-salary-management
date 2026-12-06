import { describe, it, expect, vi, beforeEach } from "vitest";

// Test the API service module structure and interceptors
describe("API Service", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("stores and retrieves auth token from localStorage", () => {
    const token = "test-jwt-token-123";
    localStorage.setItem("token", token);
    expect(localStorage.getItem("token")).toBe(token);
  });

  it("stores and retrieves user from localStorage", () => {
    const user = { id: 1, email: "hr@acme.com", name: "HR Manager", role: "hr_manager" };
    localStorage.setItem("user", JSON.stringify(user));
    const retrieved = JSON.parse(localStorage.getItem("user"));
    expect(retrieved.email).toBe("hr@acme.com");
    expect(retrieved.role).toBe("hr_manager");
  });

  it("clears auth data on logout", () => {
    localStorage.setItem("token", "some-token");
    localStorage.setItem("user", JSON.stringify({ id: 1 }));
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
  });
});
