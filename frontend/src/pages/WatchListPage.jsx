import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../services/api";

import MovieCard from "../components/MovieCard";


function WatchlistPage() {

    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    async function fetchWatchlist() {
        try {
            setError(null);
            const response = await api.get("/movies/watchlist");
            setMovies(response.data);
        } catch(error) {
            setError("Failed to load watchlist");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchWatchlist();
    }, []);

    return (
        <div className="p-8">

            <h1 className="text-3xl font-bold mb-6">
                Watchlist
            </h1>

            {loading && (
                <p className="text-zinc-400">Loading your watchlist...</p>
            )}

            {error && (
                <p className="text-red-400">{error}</p>
            )}

            {!loading && !error && movies.length === 0 && (
                <div className="text-center py-16">
                    <p className="text-zinc-400 text-lg mb-4">Your watchlist is empty</p>
                    <Link
                        to="/explore"
                        className="text-green-400 hover:text-green-300 font-semibold"
                    >
                        Explore movies to add
                    </Link>
                </div>
            )}

            <div className="flex flex-wrap gap-6">
                {movies.map((movie) => (
                    <MovieCard
                        key={movie.id}
                        status="WATCHLIST"
                        onStatusChange={fetchWatchlist}
                        movie={{
                            id: movie.movieId,
                            title: movie.title,
                            poster_path: movie.poster
                        }}
                    />
                ))}
            </div>

        </div>
    );
}

export default WatchlistPage;
