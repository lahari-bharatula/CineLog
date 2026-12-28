import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import useAuthStore from "../store/authStore";
import StarRating from "./StarRating";

function MovieCard({ movie, onStatusChange, status, rating, watchedAt }) {
    const imageUrl = `https://image.tmdb.org/t/p/w500/${movie.poster_path}`;
    const { user } = useAuthStore();
    const [feedback, setFeedback] = useState(null);

    async function addToWatchlist() {
        try {
            await api.post("/movies/watchlist", {
                movieId: movie.id,
                title: movie.title,
                poster: movie.poster_path
            });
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
            await api.post("/movies/watched", {
                movieId: movie.id,
                title: movie.title,
                poster: movie.poster_path,
            });
            onStatusChange?.();
        } catch (error) {
            setFeedback({ type: "error", text: error.response?.data?.message || "Failed" });
            setTimeout(() => setFeedback(null), 3000);
        }
    }

    return (
        <div className="w-48">
            <Link to={`/movie/${movie.id}`}>
                <div className="w-48 hover:scale-105 transition duration-300 cursor-pointer">
                    <img
                        src={imageUrl}
                        alt={movie.title}
                        className="rounded-xl"
                    />
                    <h2 className="mt-2 font-semibold">
                        {movie.title}
                    </h2>
                </div>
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
                <div className="flex gap-2 mt-2">
                    <button
                        onClick={addToWatchlist}
                        disabled={status === "WATCHLIST"}
                        className={`
                            flex-1 rounded-md py-1 border text-xs transition-all
                            ${status === "WATCHLIST"
                                ? "bg-green-500 text-black border-green-500 cursor-not-allowed"
                                : "bg-zinc-900 border-zinc-700 text-zinc-300 hover:border-green-500 hover:text-green-400"
                            }
                        `}
                    >
                        {status === "WATCHLIST" ? "✓ Saved" : "+ Watchlist"}
                    </button>

                    <button
                        onClick={markWatched}
                        disabled={status === "WATCHED"}
                        className={`
                            flex-1 rounded-md py-1 border text-xs transition-all
                            ${status === "WATCHED"
                                ? "bg-green-500 text-black border-green-500 cursor-not-allowed"
                                : "bg-zinc-900 border-zinc-700 text-zinc-300 hover:border-green-500 hover:text-green-400"
                            }
                        `}
                    >
                        {status === "WATCHED" ? "✓ Watched" : "Watched"}
                    </button>
                </div>
            )}
        </div>
    );
}

export default MovieCard;
