import { describe, it, expect, vi, beforeEach } from "vitest";
import useMovieStatusStore from "../store/movieStatusStore";

vi.mock("../services/api", () => ({
    default: {
        get: vi.fn(),
    },
}));

import api from "../services/api";

describe("movieStatusStore", () => {
    beforeEach(() => {
        useMovieStatusStore.setState({ statuses: {}, loaded: false, loading: false });
        vi.clearAllMocks();
    });

    it("starts empty", () => {
        const { statuses, loaded } = useMovieStatusStore.getState();
        expect(statuses).toEqual({});
        expect(loaded).toBe(false);
    });

    it("fetchStatuses populates statuses from watchlist and watched", async () => {
        api.get.mockImplementation((url) => {
            if (url === "/movies/watchlist") {
                return Promise.resolve({ data: [{ movieId: 1, title: "A" }, { movieId: 2, title: "B" }] });
            }
            if (url === "/movies/watched") {
                return Promise.resolve({ data: [{ movieId: 3, title: "C", rating: 4, watchedAt: "2026-01-01" }] });
            }
        });

        await useMovieStatusStore.getState().fetchStatuses();
        const { statuses, loaded } = useMovieStatusStore.getState();
        expect(loaded).toBe(true);
        expect(statuses[1]).toEqual({ status: "WATCHLIST", rating: null, watchedAt: null });
        expect(statuses[2]).toEqual({ status: "WATCHLIST", rating: null, watchedAt: null });
        expect(statuses[3]).toEqual({ status: "WATCHED", rating: 4, watchedAt: "2026-01-01" });
    });

    it("getStatus returns null for unknown movie", () => {
        const result = useMovieStatusStore.getState().getStatus(999);
        expect(result).toBeNull();
    });

    it("setMovieStatus updates a single movie", () => {
        useMovieStatusStore.getState().setMovieStatus(42, { status: "WATCHED", rating: 5, watchedAt: null });
        const result = useMovieStatusStore.getState().getStatus(42);
        expect(result.status).toBe("WATCHED");
        expect(result.rating).toBe(5);
    });

    it("removeMovie deletes entry", () => {
        useMovieStatusStore.getState().setMovieStatus(10, { status: "WATCHLIST", rating: null, watchedAt: null });
        expect(useMovieStatusStore.getState().getStatus(10)).not.toBeNull();
        useMovieStatusStore.getState().removeMovie(10);
        expect(useMovieStatusStore.getState().getStatus(10)).toBeNull();
    });

    it("clear resets everything", () => {
        useMovieStatusStore.getState().setMovieStatus(1, { status: "WATCHED", rating: 3, watchedAt: null });
        useMovieStatusStore.setState({ loaded: true });
        useMovieStatusStore.getState().clear();
        expect(useMovieStatusStore.getState().statuses).toEqual({});
        expect(useMovieStatusStore.getState().loaded).toBe(false);
    });

    it("watched overrides watchlist for same movieId", async () => {
        api.get.mockImplementation((url) => {
            if (url === "/movies/watchlist") {
                return Promise.resolve({ data: [{ movieId: 5, title: "X" }] });
            }
            if (url === "/movies/watched") {
                return Promise.resolve({ data: [{ movieId: 5, title: "X", rating: 3.5, watchedAt: "2026-06-15" }] });
            }
        });
        await useMovieStatusStore.getState().fetchStatuses();
        expect(useMovieStatusStore.getState().getStatus(5).status).toBe("WATCHED");
    });
});
