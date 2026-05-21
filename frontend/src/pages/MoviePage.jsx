import { useParams } from "react-router-dom";
import {useState, useEffect} from "react";
import tmdb from "../services/tmdb";
function MoviePage(){
    const {id}= useParams();
    console.log(id);
    const [movie, setMovie]=useState(null);
    useEffect(()=>{
        async function fetchMovie(){
            try{
                const response=await tmdb.get(`/movie/${id}`);
                setMovie(response.data);
            }
            catch(error){
                console.log(error);
            }
        }
        fetchMovie();
    }, [id]);
     if (!movie) {
    return <div className="text-white p-10">Loading...</div>;
  }

  const imageUrl =
    `https://image.tmdb.org/t/p/w500${movie.poster_path}`;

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

          <p className="mt-6">
            ⭐ {movie.vote_average.toFixed(1)}
          </p>

          <p className="mt-2">
            Release Date: {movie.release_date}
          </p>

        </div>

      </div>

    </div>
  );
}
export default MoviePage;