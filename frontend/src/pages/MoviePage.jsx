import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import tmdb from "../services/tmdb";
import api from "../services/api";
import useAuthStore from "../store/authStore";
import StarRating from "../components/StarRating";

function MoviePage() {
    const { id } = useParams();
    const { user } = useAuthStore();

    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);
    const [userMovie, setUserMovie] = useState(null);
    const [ratingLoading, setRatingLoading] = useState(false);
    const [ratingError, setRatingError] = useState(null);

    useEffect(() => {
        async function fetchMovie() {
            try {
                const response = await tmdb.get(`/movie/${id}`);
                setMovie(response.data);
            } catch (error) {
                console.error("Failed to fetch movie:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchMovie();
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
            } catch (error) {
                console.error("Failed to fetch user movie status:", error);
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
        } catch (error) {
            const msg = error.response?.data?.message || "Failed to save rating";
            setRatingError(msg);
        } finally {
            setRatingLoading(false);
        }
    }

    if (loading) {
        return <div className="text-white p-10 text-zinc-400">Loading movie details...</div>;
    }

    if (!movie) {
        return <div className="text-white p-10 text-red-400">Failed to load movie.</div>;
    }

    const imageUrl = `https://image.tmdb.org/t/p/w500${movie.poster_path}`;
    const isWatched = userMovie?.status === "WATCHED";
    const isInLibrary = userMovie !== null;

    return (
        <div className="text-white p-10">
            <div className="flex gap-10">
                <img
                    src={imageUrl}
                    alt={movie.title}
                    className="w-72 rounded-xl"
                />

                <div>
                    <h1 className="text-5xl font-bold">
                        {movie.title}
                    </h1>

                    <p className="mt-6 text-zinc-300 max-w-2xl">
                        {movie.overview}
                    </p>

                    <p className="mt-6 text-zinc-400">
                        TMDB: {movie.vote_average.toFixed(1)} / 10
                    </p>

                    <p className="mt-2 text-zinc-400">
                        Release Date: {movie.release_date}
                    </p>

                    {user && (
                        <div className="mt-8">
                            <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wide mb-2">
                                Your Rating
                            </h3>

                            {isWatched ? (
                                <div>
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
                                    {userMovie.rating !== null && (
                                        <button
                                            onClick={() => handleRatingChange(null)}
                                            className="text-xs text-zinc-500 hover:text-zinc-300 mt-2 transition"
                                        >
                                            Remove rating
                                        </button>
                                    )}
                                </div>
                            ) : isInLibrary ? (
                                <p className="text-sm text-zinc-500">
                                    Mark as watched to rate this movie
                                </p>
                            ) : (
                                <p className="text-sm text-zinc-500">
                                    Add to your watched list to rate this movie
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default MoviePage;
