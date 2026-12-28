import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute";
import useAuthStore from "../store/authStore";

vi.mock("../store/authStore");

function renderWithRouter(initialEntry, element) {
    return render(
        <MemoryRouter initialEntries={[initialEntry]}>
            <Routes>
                <Route path="/login" element={<div>Login Page</div>} />
                <Route path="/protected" element={element} />
            </Routes>
        </MemoryRouter>
    );
}

describe("ProtectedRoute", () => {
    beforeEach(() => {
        vi.restoreAllMocks();
    });

    it("redirects to login when not authenticated", () => {
        useAuthStore.mockReturnValue(null);
        renderWithRouter(
            "/protected",
            <ProtectedRoute><div>Secret</div></ProtectedRoute>
        );
        expect(screen.getByText("Login Page")).toBeInTheDocument();
        expect(screen.queryByText("Secret")).not.toBeInTheDocument();
    });

    it("renders children when authenticated", () => {
        useAuthStore.mockReturnValue({ id: "1", username: "test" });
        renderWithRouter(
            "/protected",
            <ProtectedRoute><div>Secret</div></ProtectedRoute>
        );
        expect(screen.getByText("Secret")).toBeInTheDocument();
    });
});
