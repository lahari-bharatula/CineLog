import { useEffect, useState } from "react";

import api from "../services/api";

import MovieCard from "../components/MovieCard";

function WatchedPage() {

    const [movies, setMovies] = useState([]);
     async function fetchWatchedlist() {

            try {

                const response =
                    await api.get(
                        "/movies/watched"
                    );

                setMovies(response.data);

            } catch(error) {

                console.log(error);
            }
        }

    useEffect(() => {
        fetchWatchedlist();

    }, []);

    return (

        <div className="p-8">

            <h1 className="text-3xl font-bold mb-6">
                Movies you already watched
            </h1>

            <div className="flex flex-wrap gap-6">

                {
                    movies.map((movie) => (

                        <MovieCard
                            key={movie.id}
                            status="WATCHED"
                            onStatusChange={fetchWatchedlist}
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

export default WatchedPage;