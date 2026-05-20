import HeroSection from "../components/HeroSection";
import {useEffect, useState} from "react";
import MovieCard from "../components/MovieCard";

import tmdb from "../services/tmdb";

function HomePage(){
   const [movies, setMovies]=useState([])
   useEffect(() =>{
    async function fetchMovies(){
        try{
            const response = await tmdb.get("/trending/movie/week");
            console.log(response.data.results);
            setMovies(response.data.results);
        }
        catch(error){
            console.log(error);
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

                <div className="flex gap-6 overflow-x-scroll">

                    {movies.map((movie) => (
                        <MovieCard
                            key={movie.id}
                            movie={movie}
                        />
                    ))}

                </div>

            </section>
        </>
    );
}
export default HomePage; 