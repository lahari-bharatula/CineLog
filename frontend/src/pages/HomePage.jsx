import HeroSection from "../components/HeroSection";
import {useEffect, useState} from "react";
import MovieCard from "../components/MovieCard";

import tmdb from "../services/tmdb";

function HomePage(){
   const [movies, setMovies]=useState([]);
   const [loading, setLoading] = useState(true);

   useEffect(() =>{
    async function fetchMovies(){
        try{
            const response = await tmdb.get("/trending/movie/week");
            setMovies(response.data.results);
        }
        catch(error){
            console.error("Failed to fetch trending movies:", error);
        } finally {
            setLoading(false);
        }
    }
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
