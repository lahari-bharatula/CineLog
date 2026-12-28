import { useParams } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import tmdb from "../services/tmdb";
import api from "../services/api";
import useAuthStore from "../store/authStore";
import StarRating from "../components/StarRating";

function formatRuntime(minutes) {
    if (!minutes) return null;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function MoviePage() {
    const { id } = useParams();
    const { user } = useAuthStore();

    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [userMovie, setUserMovie] = useState(null);
    const [ratingLoading, setRatingLoading] = useState(false);
    const [ratingError, setRatingError] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [editingDate, setEditingDate] = useState(false);
    const [dateLoading, setDateLoading] = useState(false);
    const [showListPicker, setShowListPicker] = useState(false);
    const [userLists, setUserLists] = useState([]);
    const [listMsg, setListMsg] = useState(null);
    const [editingReview, setEditingReview] = useState(false);
    const [reviewInput, setReviewInput] = useState("");
    const [reviewLoading, setReviewLoading] = useState(false);
    const [reviewError, setReviewError] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [actionError, setActionError] = useState(null);
    const listPickerRef = useRef(null);

    useEffect(() => {
        if (!showListPicker) return;
        function handleClickOutside(e) {
            if (listPickerRef.current && !listPickerRef.current.contains(e.target)) {
                setShowListPicker(false);
                setListMsg(null);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [showListPicker]);

    useEffect(() => {
        const controller = new AbortController();
        async function fetchMovie() {
            setLoading(true);
            setError(null);
            try {
                const response = await tmdb.get(
                    `/movie/${id}?append_to_response=credits`,
                    { signal: controller.signal }
                );
                setMovie(response.data);
            } catch (err) {
                if (controller.signal.aborted) return;
                setError("Failed to load movie details");
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }
        fetchMovie();
        return () => controller.abort();
    }, [id]);

    useEffect(() => {
        if (!user) {
            setUserMovie(null);
            return;
        }

        async function fetchUserMovie() {
            try {
                const [watchlistRes, watchedRes] = await Promise.all([
                    api.get("/movies/watchlist"),
                    api.get("/movies/watched")
                ]);
                const movieId = parseInt(id);
                const found =
                    watchedRes.data.find(m => m.movieId === movieId) ||
                    watchlistRes.data.find(m => m.movieId === movieId);
                setUserMovie(found || null);
            } catch (err) {
                // Non-critical — user just won't see their status
            }
        }

        fetchUserMovie();
    }, [id, user]);

    async function handleRatingChange(newRating) {
        setRatingError(null);
        setRatingLoading(true);
        try {
            const res = await api.patch(
                `/movies/${id}/rating`,
                { rating: newRating }
            );
            setUserMovie(res.data);
        } catch (err) {
            setRatingError(err.response?.data?.message || "Failed to save rating");
        } finally {
            setRatingLoading(false);
        }
    }

    async function handleAddToWatchlist() {
        if (!movie || actionLoading) return;
        setActionLoading(true);
        try {
            await api.post("/movies/watchlist", {
                movieId: movie.id,
                title: movie.title,
                poster: movie.poster_path
            });
            setUserMovie(prev => prev
                ? { ...prev, status: "WATCHLIST" }
                : { movieId: movie.id, status: "WATCHLIST", rating: null }
            );
        } catch (err) {
            setActionError(err.response?.data?.message || "Failed to add to watchlist");
            setTimeout(() => setActionError(null), 3000);
        } finally {
            setActionLoading(false);
        }
    }

    async function handleMarkWatched() {
        if (!movie || actionLoading) return;
        setActionLoading(true);
        try {
            const res = await api.post("/movies/watched", {
                movieId: movie.id,
                title: movie.title,
                poster: movie.poster_path
            });
            setUserMovie(res.data);
        } catch (err) {
            setActionError(err.response?.data?.message || "Failed to mark as watched");
            setTimeout(() => setActionError(null), 3000);
        } finally {
            setActionLoading(false);
        }
    }

    async function toggleListPicker() {
        if (showListPicker) {
            setShowListPicker(false);
            setListMsg(null);
            return;
        }
        setListMsg(null);
        try {
            const res = await api.get("/lists");
            setUserLists(res.data);
        } catch {
            setUserLists([]);
        }
        setShowListPicker(true);
    }

    async function handleAddToList(listId) {
        setListMsg(null);
        try {
            await api.post(`/lists/${listId}/movies`, { movieId: parseInt(id) });
            setListMsg("Added!");
            setTimeout(() => { setShowListPicker(false); setListMsg(null); }, 1000);
        } catch (err) {
            setListMsg(err.response?.data?.message || "Failed to add");
        }
    }

    async function handleDateChange(dateStr) {
        setDateLoading(true);
        try {
            const res = await api.patch(
                `/movies/${id}/watched-date`,
                { watchedAt: new Date(dateStr).toISOString() }
            );
            setUserMovie(res.data);
            setEditingDate(false);
        } catch {
            // silent
        } finally {
            setDateLoading(false);
        }
    }

    function formatWatchedDate(dateStr) {
        if (!dateStr) return null;
        return new Date(dateStr).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    }

    async function handleSaveReview() {
        const trimmed = reviewInput.trim();
        if (!trimmed) return;
        setReviewLoading(true);
        setReviewError(null);
        try {
            const res = await api.put(`/movies/${id}/review`, { review: trimmed });
            setUserMovie(res.data);
            setEditingReview(false);
        } catch (err) {
            setReviewError(err.response?.data?.message || "Failed to save review");
        } finally {
            setReviewLoading(false);
        }
    }

    async function handleDeleteReview() {
        setReviewLoading(true);
        try {
            const res = await api.delete(`/movies/${id}/review`);
            setUserMovie(res.data);
            setConfirmDelete(false);
            setEditingReview(false);
        } catch {
            // silent
        } finally {
            setReviewLoading(false);
        }
    }

    function toInputDate(dateStr) {
        if (!dateStr) return "";
        const d = new Date(dateStr);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }

    // Loading skeleton
    if (loading) {
        return (
            <div className="text-white">
                <div className="h-[450px] bg-zinc-900 animate-pulse" />
                <div className="max-w-6xl mx-auto px-8 -mt-32">
                    <div className="flex gap-8">
                        <div className="w-64 h-96 bg-zinc-800 rounded-xl animate-pulse shrink-0" />
                        <div className="pt-36 flex-1 space-y-4">
                            <div className="h-10 w-80 bg-zinc-800 rounded animate-pulse" />
                            <div className="h-5 w-48 bg-zinc-800 rounded animate-pulse" />
                            <div className="h-20 w-full bg-zinc-800 rounded animate-pulse" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !movie) {
        return (
            <div className="text-white p-10 text-center">
                <p className="text-red-400 text-lg mb-4">{error || "Movie not found"}</p>
                {error && (
                    <button
                        onClick={() => window.location.reload()}
                        className="px-5 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-300 hover:border-green-500 hover:text-green-400 transition"
                    >
                        Retry
                    </button>
                )}
            </div>
        );
    }

    const backdropUrl = movie.backdrop_path
        ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`
        : null;
    const posterUrl = movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : null;
    const year = movie.release_date?.split("-")[0];
    const runtime = formatRuntime(movie.runtime);
    const genres = movie.genres?.map(g => g.name) || [];
    const director = movie.credits?.crew?.find(p => p.job === "Director");
    const cast = movie.credits?.cast?.slice(0, 10) || [];
    const isWatched = userMovie?.status === "WATCHED";
    const isWatchlist = userMovie?.status === "WATCHLIST";
    const isInLibrary = userMovie !== null;

    return (
        <div className="text-white pb-16">
            {/* Backdrop hero */}
            <div className="relative h-[450px] overflow-hidden">
                {backdropUrl ? (
                    <img
                        src={backdropUrl}
                        alt=""
                        className="w-full h-full object-cover object-top"
                    />
                ) : (
                    <div className="w-full h-full bg-zinc-900" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
            </div>

            {/* Main content */}
            <div className="max-w-6xl mx-auto px-8 -mt-56 relative z-10">
                <div className="flex gap-8 items-start">
                    {/* Poster */}
                    <div className="shrink-0 hidden sm:block">
                        {posterUrl ? (
                            <img
                                src={posterUrl}
                                alt={movie.title}
                                className="w-64 rounded-xl shadow-2xl shadow-black/50"
                            />
                        ) : (
                            <div className="w-64 h-96 bg-zinc-800 rounded-xl flex items-center justify-center text-zinc-600">
                                No Poster
                            </div>
                        )}
                    </div>

                    {/* Info */}
                    <div className="pt-24 sm:pt-32 flex-1 min-w-0">
                        <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
                            {movie.title}
                        </h1>

                        {movie.original_title && movie.original_title !== movie.title && (
                            <p className="mt-1 text-zinc-400 text-lg italic">
                                {movie.original_title}
                            </p>
                        )}

                        {/* Meta row */}
                        <div className="flex flex-wrap items-center gap-3 mt-4 text-sm text-zinc-400">
                            {year && <span>{year}</span>}
                            {runtime && (
                                <>
                                    <span className="text-zinc-600">·</span>
                                    <span>{runtime}</span>
                                </>
                            )}
                            {movie.vote_average > 0 && (
                                <>
                                    <span className="text-zinc-600">·</span>
                                    <span className="text-yellow-400">
                                        ★ {movie.vote_average.toFixed(1)}
                                    </span>
                                </>
                            )}
                            {director && (
                                <>
                                    <span className="text-zinc-600">·</span>
                                    <span>
                                        Directed by{" "}
                                        <span className="text-zinc-200">{director.name}</span>
                                    </span>
                                </>
                            )}
                        </div>

                        {/* Genres */}
                        {genres.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-4">
                                {genres.map(genre => (
                                    <span
                                        key={genre}
                                        className="px-3 py-1 rounded-full text-xs font-medium bg-zinc-800 text-zinc-300 border border-zinc-700"
                                    >
                                        {genre}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* Overview */}
                        {movie.overview && (
                            <p className="mt-6 text-zinc-300 leading-relaxed max-w-3xl">
                                {movie.overview}
                            </p>
                        )}

                        {/* Action buttons + rating */}
                        {user && (
                            <div className="mt-8 flex flex-wrap items-start gap-6">
                                {actionError && (
                                    <p className="text-xs text-red-400 w-full">{actionError}</p>
                                )}
                                {/* Action buttons */}
                                <div className="flex gap-3">
                                    <button
                                        onClick={handleAddToWatchlist}
                                        disabled={isWatchlist || actionLoading}
                                        className={`
                                            px-5 py-2.5 rounded-lg text-sm font-semibold transition-all
                                            ${isWatchlist
                                                ? "bg-green-500 text-black cursor-not-allowed"
                                                : "bg-zinc-800 border border-zinc-700 text-zinc-300 hover:border-green-500 hover:text-green-400"
                                            }
                                        `}
                                    >
                                        {isWatchlist ? "✓ In Watchlist" : "+ Watchlist"}
                                    </button>

                                    <button
                                        onClick={handleMarkWatched}
                                        disabled={isWatched || actionLoading}
                                        className={`
                                            px-5 py-2.5 rounded-lg text-sm font-semibold transition-all
                                            ${isWatched
                                                ? "bg-green-500 text-black cursor-not-allowed"
                                                : "bg-zinc-800 border border-zinc-700 text-zinc-300 hover:border-green-500 hover:text-green-400"
                                            }
                                        `}
                                    >
                                        {isWatched ? "✓ Watched" : "Watched"}
                                    </button>

                                    <div className="relative" ref={listPickerRef}>
                                        <button
                                            onClick={toggleListPicker}
                                            className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-zinc-800 border border-zinc-700 text-zinc-300 hover:border-green-500 hover:text-green-400 transition-all"
                                        >
                                            + List
                                        </button>
                                        {showListPicker && (
                                            <div className="absolute top-full left-0 mt-2 w-56 bg-zinc-900 border border-zinc-700 rounded-lg shadow-xl z-20 max-h-48 overflow-y-auto">
                                                {userLists.length === 0 ? (
                                                    <p className="p-3 text-xs text-zinc-500">No lists yet. Create one from the Lists page.</p>
                                                ) : (
                                                    userLists.map((l) => (
                                                        <button
                                                            key={l.id}
                                                            onClick={() => handleAddToList(l.id)}
                                                            className="w-full text-left px-3 py-2 text-sm hover:bg-zinc-800 transition"
                                                        >
                                                            {l.name}
                                                            <span className="text-zinc-600 ml-1 text-xs">({l._count.movies})</span>
                                                        </button>
                                                    ))
                                                )}
                                                {listMsg && <p className="px-3 py-2 text-xs text-green-400">{listMsg}</p>}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Rating */}
                                <div>
                                    {isWatched ? (
                                        <div>
                                            <p className="text-xs text-zinc-500 uppercase tracking-wide mb-1">
                                                Your Rating
                                            </p>
                                            <StarRating
                                                rating={userMovie.rating}
                                                onChange={handleRatingChange}
                                                size="lg"
                                            />
                                            {ratingLoading && (
                                                <p className="text-xs text-zinc-500 mt-1">Saving...</p>
                                            )}
                                            {ratingError && (
                                                <p className="text-xs text-red-400 mt-1">{ratingError}</p>
                                            )}
                                            {userMovie.rating !== null && userMovie.rating !== undefined && (
                                                <button
                                                    onClick={() => handleRatingChange(null)}
                                                    className="text-xs text-zinc-500 hover:text-zinc-300 mt-1 transition"
                                                >
                                                    Remove rating
                                                </button>
                                            )}
                                        </div>
                                    ) : (
                                        <p className="text-xs text-zinc-500 pt-2">
                                            {isInLibrary
                                                ? "Mark as watched to rate"
                                                : "Add to watched to rate"
                                            }
                                        </p>
                                    )}

                                {/* Watched date */}
                                {isWatched && (
                                    <div className="mt-2">
                                        {editingDate ? (
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="date"
                                                    defaultValue={toInputDate(userMovie.watchedAt)}
                                                    max={toInputDate(new Date().toISOString())}
                                                    onChange={(e) => {
                                                        if (e.target.value) handleDateChange(e.target.value);
                                                    }}
                                                    className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-sm text-zinc-200 focus:outline-none focus:border-green-400"
                                                />
                                                {dateLoading && <span className="text-xs text-zinc-500">Saving...</span>}
                                                <button onClick={() => setEditingDate(false)} className="text-xs text-zinc-500 hover:text-zinc-300">Cancel</button>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => setEditingDate(true)}
                                                className="text-xs text-zinc-500 hover:text-zinc-300 transition"
                                            >
                                                {userMovie.watchedAt
                                                    ? `Watched ${formatWatchedDate(userMovie.watchedAt)}`
                                                    : "Add watched date"
                                                }
                                            </button>
                                        )}
                                    </div>
                                )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Review section */}
                {user && isWatched && (
                    <section className="mt-10">
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="text-xl font-bold">Your Review</h2>
                            {!editingReview && userMovie.review && (
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => { setReviewInput(userMovie.review); setEditingReview(true); setConfirmDelete(false); }}
                                        className="text-xs text-green-400 hover:underline"
                                    >
                                        Edit
                                    </button>
                                    {confirmDelete ? (
                                        <span className="flex gap-2 text-xs">
                                            <button onClick={handleDeleteReview} disabled={reviewLoading} className="text-red-400 hover:underline">Confirm delete</button>
                                            <button onClick={() => setConfirmDelete(false)} className="text-zinc-500 hover:underline">Cancel</button>
                                        </span>
                                    ) : (
                                        <button onClick={() => setConfirmDelete(true)} className="text-xs text-zinc-500 hover:text-red-400">Delete</button>
                                    )}
                                </div>
                            )}
                        </div>

                        {editingReview ? (
                            <div className="space-y-2">
                                <textarea
                                    value={reviewInput}
                                    onChange={(e) => setReviewInput(e.target.value)}
                                    maxLength={2000}
                                    rows={5}
                                    placeholder="What did you think of this movie?"
                                    className="w-full max-w-3xl bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-sm text-zinc-200 focus:outline-none focus:border-green-400 resize-none"
                                />
                                <div className="flex items-center gap-3">
                                    <span className="text-xs text-zinc-600">{reviewInput.trim().length}/2000</span>
                                    <button
                                        onClick={handleSaveReview}
                                        disabled={reviewLoading || !reviewInput.trim()}
                                        className="px-4 py-1.5 bg-green-500 text-black text-sm rounded-lg font-medium hover:bg-green-400 transition disabled:opacity-50"
                                    >
                                        {reviewLoading ? "Saving..." : "Save"}
                                    </button>
                                    <button onClick={() => { setEditingReview(false); setReviewError(null); }} className="px-4 py-1.5 border border-zinc-700 text-sm rounded-lg hover:bg-zinc-800 transition">Cancel</button>
                                </div>
                                {reviewError && <p className="text-xs text-red-400">{reviewError}</p>}
                            </div>
                        ) : userMovie.review ? (
                            <p className="text-sm text-zinc-300 leading-relaxed max-w-3xl whitespace-pre-line">{userMovie.review}</p>
                        ) : (
                            <button
                                onClick={() => { setReviewInput(""); setEditingReview(true); }}
                                className="text-sm text-zinc-500 hover:text-green-400 transition"
                            >
                                Write a review...
                            </button>
                        )}
                    </section>
                )}

                {/* Cast section */}
                {cast.length > 0 && (
                    <section className="mt-14">
                        <h2 className="text-xl font-bold mb-6">Cast</h2>
                        <div className="flex gap-4 overflow-x-auto pb-4">
                            {cast.map(person => (
                                <div
                                    key={person.credit_id}
                                    className="shrink-0 w-28 text-center"
                                >
                                    {person.profile_path ? (
                                        <img
                                            src={`https://image.tmdb.org/t/p/w185${person.profile_path}`}
                                            alt={person.name}
                                            className="w-28 h-28 rounded-full object-cover mx-auto"
                                        />
                                    ) : (
                                        <div className="w-28 h-28 rounded-full bg-zinc-800 mx-auto flex items-center justify-center text-zinc-600 text-2xl">
                                            {person.name.charAt(0)}
                                        </div>
                                    )}
                                    <p className="mt-2 text-sm font-medium truncate">
                                        {person.name}
                                    </p>
                                    <p className="text-xs text-zinc-500 truncate">
                                        {person.character}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}

export default MoviePage;
