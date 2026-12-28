import { create } from "zustand";
import api from "../services/api";

const useMovieStatusStore = create((set, get) => ({
    statuses: {},
    loaded: false,
    loading: false,

    fetchStatuses: async () => {
        const { loading } = get();
        if (loading) return;
        set({ loading: true });
        try {
            const [watchlistRes, watchedRes] = await Promise.all([
                api.get("/movies/watchlist"),
                api.get("/movies/watched"),
            ]);
            const map = {};
            for (const m of watchlistRes.data) {
                map[m.movieId] = { status: "WATCHLIST", rating: null, watchedAt: null };
            }
            for (const m of watchedRes.data) {
                map[m.movieId] = { status: "WATCHED", rating: m.rating, watchedAt: m.watchedAt };
            }
            set({ statuses: map, loaded: true, loading: false });
        } catch {
            set({ loading: false });
        }
    },

    getStatus: (movieId) => {
        return get().statuses[movieId] || null;
    },

    setMovieStatus: (movieId, data) => {
        set((state) => ({
            statuses: { ...state.statuses, [movieId]: data },
        }));
    },

    removeMovie: (movieId) => {
        set((state) => {
            const next = { ...state.statuses };
            delete next[movieId];
            return { statuses: next };
        });
    },

    clear: () => set({ statuses: {}, loaded: false, loading: false }),
}));

export default useMovieStatusStore;
