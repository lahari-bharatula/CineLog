import HeroSection from "../components/HeroSection";
import {useEffect, useState} from "react";
import MovieCard from "../components/MovieCard";

import tmdb from "../services/tmdb";

function HomePage(){
   const [movies, setMovies]=useState([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);

   async function fetchMovies(){
       setLoading(true);
       setError(null);
       try{
           const response = await tmdb.get("/trending/movie/week");
           setMovies(response.data.results);
       }
       catch(err){
           console.error("Failed to fetch trending movies:", err);
           setError("Could not load trending movies. Please try again.");
       } finally {
           setLoading(false);
       }
   }

   useEffect(() =>{
    fetchMovies();
   }, []);

    return(
        <>
        <HeroSection/>
         <section className="px-8 py-10">

                <h1 className="text-3xl font-bold mb-6">
                    Trending This Week
                </h1>

                {loading ? (
                    <p className="text-zinc-400">Loading trending movies...</p>
                ) : error ? (
                    <div className="text-center py-8">
                        <p className="text-red-400 mb-4">{error}</p>
                        <button
                            onClick={fetchMovies}
                            className="px-5 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-sm text-zinc-300 hover:border-green-500 hover:text-green-400 transition"
                        >
                            Retry
                        </button>
                    </div>
                ) : (
                    <div className="flex gap-6 overflow-x-scroll">
                        {movies.map((movie) => (
                            <MovieCard
                                key={movie.id}
                                movie={movie}
                            />
                        ))}
                    </div>
                )}

            </section>
        </>
    );
}
export default HomePage;
