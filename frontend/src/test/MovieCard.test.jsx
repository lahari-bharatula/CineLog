import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MovieCard from "../components/MovieCard";
import useMovieStatusStore from "../store/movieStatusStore";
import useAuthStore from "../store/authStore";

vi.mock("../services/api", () => ({
    default: {
        post: vi.fn(),
        get: vi.fn(),
    },
}));

function renderCard(props = {}) {
    const movie = { id: 100, title: "Test Movie", poster_path: "/test.jpg", ...props.movie };
    return render(
        <MemoryRouter>
            <MovieCard movie={movie} {...props} />
        </MemoryRouter>
    );
}

function getBadge(text) {
    const els = screen.queryAllByText(text);
    return els.find((el) => el.tagName === "SPAN" && el.className.includes("absolute")) || null;
}

describe("MovieCard status display", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        useMovieStatusStore.setState({ statuses: {}, loaded: true, loading: false });
        useAuthStore.setState({ user: { id: 1, username: "test" }, token: "tok" });
    });

    it("shows Watched badge when store has WATCHED status", () => {
        useMovieStatusStore.getState().setMovieStatus(100, { status: "WATCHED", rating: 4, watchedAt: "2026-01-01" });
        renderCard();
        expect(getBadge("Watched")).not.toBeNull();
    });

    it("shows Watchlist badge when store has WATCHLIST status", () => {
        useMovieStatusStore.getState().setMovieStatus(100, { status: "WATCHLIST", rating: null, watchedAt: null });
        renderCard();
        expect(getBadge("Watchlist")).not.toBeNull();
    });

    it("shows no badge for unknown movie", () => {
        renderCard();
        expect(getBadge("Watched")).toBeNull();
        expect(getBadge("Watchlist")).toBeNull();
    });

    it("prefers explicit status prop over store", () => {
        useMovieStatusStore.getState().setMovieStatus(100, { status: "WATCHLIST", rating: null, watchedAt: null });
        renderCard({ status: "WATCHED" });
        expect(getBadge("Watched")).not.toBeNull();
    });

    it("does not show badges for logged out user", () => {
        useAuthStore.setState({ user: null, token: null });
        useMovieStatusStore.getState().setMovieStatus(100, { status: "WATCHED", rating: 4, watchedAt: null });
        renderCard();
        expect(getBadge("Watched")).toBeNull();
    });

    it("disables watchlist button when already watched", () => {
        useMovieStatusStore.getState().setMovieStatus(100, { status: "WATCHED", rating: null, watchedAt: null });
        renderCard();
        const saveBtn = screen.getByRole("button", { name: /save/i });
        expect(saveBtn.disabled).toBe(true);
    });
});
