import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import MovieCard from "../components/MovieCard";
import useMovieStatusStore from "../store/movieStatusStore";

function WatchlistPage() {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const fetchStatuses = useMovieStatusStore((s) => s.fetchStatuses);

    async function fetchWatchlist() {
        try {
            setError(null);
            const response = await api.get("/movies/watchlist");
            setMovies(response.data);
        } catch (error) {
            setError("Failed to load watchlist");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchWatchlist();
    }, []);

    function handleStatusChange() {
        fetchWatchlist();
        fetchStatuses();
    }

    return (
        <div className="px-4 sm:px-8 py-8">
            <h1 className="text-2xl sm:text-3xl font-bold mb-6">Watchlist</h1>

            {loading && <p className="text-zinc-400">Loading your watchlist...</p>}
            {error && <p className="text-red-400">{error}</p>}

            {!loading && !error && movies.length === 0 && (
                <div className="text-center py-16">
                    <p className="text-zinc-400 text-lg mb-4">Your watchlist is empty</p>
                    <Link to="/explore" className="text-green-400 hover:text-green-300 font-semibold">
                        Explore movies to add
                    </Link>
                </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
                {movies.map((movie) => (
                    <MovieCard
                        key={movie.id}
                        status="WATCHLIST"
                        onStatusChange={handleStatusChange}
                        movie={{ id: movie.movieId, title: movie.title, poster_path: movie.poster }}
                    />
                ))}
            </div>
        </div>
    );
}

export default WatchlistPage;
