import { useEffect, useState } from "react";

import api from "../services/api";

import MovieCard from "../components/MovieCard";


function WatchlistPage() {

    const [movies, setMovies] = useState([]);
            async function fetchWatchlist() {

            try {

                const response =
                    await api.get(
                        "/movies/watchlist"
                    );

                setMovies(response.data);

            } catch(error) {

                console.log(error);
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

            <div className="flex flex-wrap gap-6">

                {
                    movies.map((movie) => (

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

                    ))
                }

            </div>

        </div>
    );
}

export default WatchlistPage;