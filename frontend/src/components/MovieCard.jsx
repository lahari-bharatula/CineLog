import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import useAuthStore from "../store/authStore";
import useMovieStatusStore from "../store/movieStatusStore";
import StarRating from "./StarRating";

function StatusBadge({ status }) {
    if (status === "WATCHED") {
        return <span className="absolute top-1.5 left-1.5 bg-green-500 text-black text-[10px] font-bold px-1.5 py-0.5 rounded">Watched</span>;
    }
    if (status === "WATCHLIST") {
        return <span className="absolute top-1.5 left-1.5 bg-yellow-500 text-black text-[10px] font-bold px-1.5 py-0.5 rounded">Watchlist</span>;
    }
    return null;
}

function MovieCard({ movie, onStatusChange, status: statusProp, rating: ratingProp, watchedAt: watchedAtProp }) {
    const imageUrl = movie.poster_path
        ? `https://image.tmdb.org/t/p/w500/${movie.poster_path}`
        : null;
    const { user } = useAuthStore();
    const [feedback, setFeedback] = useState(null);

    const storeStatus = useMovieStatusStore((s) => s.getStatus(movie.id));
    const setMovieStatus = useMovieStatusStore((s) => s.setMovieStatus);

    const status = statusProp || storeStatus?.status || null;
    const rating = ratingProp ?? storeStatus?.rating ?? null;
    const watchedAt = watchedAtProp ?? storeStatus?.watchedAt ?? null;

    async function addToWatchlist() {
        try {
            await api.post("/movies/watchlist", {
                movieId: movie.id,
                title: movie.title,
                poster: movie.poster_path,
            });
            setMovieStatus(movie.id, { status: "WATCHLIST", rating: null, watchedAt: null });
            setFeedback({ type: "success", text: "Added!" });
            setTimeout(() => setFeedback(null), 2000);
            onStatusChange?.();
        } catch (error) {
            setFeedback({ type: "error", text: error.response?.data?.message || "Failed" });
            setTimeout(() => setFeedback(null), 3000);
        }
    }

    async function markWatched() {
        try {
            const res = await api.post("/movies/watched", {
                movieId: movie.id,
                title: movie.title,
                poster: movie.poster_path,
            });
            setMovieStatus(movie.id, { status: "WATCHED", rating: res.data.rating, watchedAt: res.data.watchedAt });
            onStatusChange?.();
        } catch (error) {
            setFeedback({ type: "error", text: error.response?.data?.message || "Failed" });
            setTimeout(() => setFeedback(null), 3000);
        }
    }

    return (
        <div className="w-36 sm:w-44 md:w-48 shrink-0">
            <Link to={`/movie/${movie.id}`}>
                <div className="relative hover:scale-105 transition duration-300 cursor-pointer">
                    {imageUrl ? (
                        <img src={imageUrl} alt={movie.title} className="rounded-xl w-full aspect-[2/3] object-cover" />
                    ) : (
                        <div className="rounded-xl w-full aspect-[2/3] bg-zinc-800 flex items-center justify-center text-zinc-600 text-xs">No Poster</div>
                    )}
                    {user && <StatusBadge status={status} />}
                </div>
                <h2 className="mt-2 font-semibold text-sm sm:text-base truncate">{movie.title}</h2>
            </Link>

            {status === "WATCHED" && (
                <div className="mt-1">
                    {rating !== null && rating !== undefined ? (
                        <StarRating rating={rating} readOnly size="sm" />
                    ) : (
                        <span className="text-xs text-zinc-500">No rating</span>
                    )}
                    {watchedAt && (
                        <p className="text-[10px] text-zinc-600 mt-0.5">
                            {new Date(watchedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </p>
                    )}
                </div>
            )}

            {feedback && (
                <p className={`text-xs mt-1 ${feedback.type === "error" ? "text-red-400" : "text-green-400"}`}>
                    {feedback.text}
                </p>
            )}

            {user && (
                <div className="flex gap-1.5 sm:gap-2 mt-2">
                    <button
                        onClick={addToWatchlist}
                        disabled={status === "WATCHLIST" || status === "WATCHED"}
                        className={`flex-1 rounded-md py-1.5 border text-xs transition-all ${
                            status === "WATCHLIST"
                                ? "bg-green-500 text-black border-green-500 cursor-not-allowed"
                                : status === "WATCHED"
                                    ? "bg-zinc-800 border-zinc-700 text-zinc-600 cursor-not-allowed"
                                    : "bg-zinc-900 border-zinc-700 text-zinc-300 hover:border-green-500 hover:text-green-400"
                        }`}
                    >
                        {status === "WATCHLIST" ? "Saved" : "+ Save"}
                    </button>
                    <button
                        onClick={markWatched}
                        disabled={status === "WATCHED"}
                        className={`flex-1 rounded-md py-1.5 border text-xs transition-all ${
                            status === "WATCHED"
                                ? "bg-green-500 text-black border-green-500 cursor-not-allowed"
                                : "bg-zinc-900 border-zinc-700 text-zinc-300 hover:border-green-500 hover:text-green-400"
                        }`}
                    >
                        {status === "WATCHED" ? "Watched" : "Watched"}
                    </button>
                </div>
            )}
        </div>
    );
}

export default MovieCard;
