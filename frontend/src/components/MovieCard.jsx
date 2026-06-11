import {Link} from "react-router-dom";
import api from "../services/api";
import useAuthStore from "../store/authStore";
function MovieCard({movie, onStatusChange,status}){
    const imageUrl= `https://image.tmdb.org/t/p/w500/${movie.poster_path}`;
    const {user} = useAuthStore();
    async function addToWatchlist() {

        try {

            await api.post("/movies/watchlist", {
                movieId: movie.id,
                title: movie.title,
                poster: movie.poster_path
            });

            alert("Added to watchlist!");
            onStatusChange?.();

        } catch(error) {

            console.log(error.response?.data);
            alert(
                error.response?.data?.message)
        }
    }
    async function markWatched() {

        try {

            await api.post("/movies/watched", {
                movieId: movie.id,
                title: movie.title,
                poster: movie.poster_path,
            });
            onStatusChange?.();

            

        } catch(error) {

            console.log(error.response?.data);
        
         alert(
        error.response?.data?.message
        );
    }
    }
    return(
        <div className="w-48">
        <Link to={`/movie/${movie.id}`}>
            <div className="w-48 hover:scale-105 transition duration-300 cursor-pointer">
                <img
                src={imageUrl}
                alt={movie.title}
                className="rounded-x1"
                />
                <h2 className ="mt-2 font-semibold">
                    {movie.title}
                </h2>
            </div>
            
        </Link>
        {
        user && (

        <div className="flex gap-2 mt-2">

    <button
        onClick={addToWatchlist}
        disabled={status === "WATCHLIST"}
        className={`
            flex-1
            rounded-md
            py-1
            border
            text-xs
            transition-all

            ${
                status === "WATCHLIST"
                ? "bg-green-500 text-black border-green-500 cursor-not-allowed"
                : "bg-zinc-900 border-zinc-700 text-zinc-300 hover:border-green-500 hover:text-green-400"
            }
        `}
    >
        {
            status === "WATCHLIST"
            ? "✓ Saved"
            : "+ Watchlist"
        }
    </button>

    <button
        onClick={markWatched}
        disabled={status === "WATCHED"}
        className={`
            flex-1
            rounded-md
            py-1
            border
            text-xs
            transition-all

            ${
                status === "WATCHED"
                ? "bg-green-500 text-black border-green-500 cursor-not-allowed"
                : "bg-zinc-900 border-zinc-700 text-zinc-300 hover:border-green-500 hover:text-green-400"
            }
        `}
    >
        {
            status === "WATCHED"
            ? "✓ Watched"
            : "Watched"
        }
    </button>

</div>

    )
}
</div>
        
    );
}
export default MovieCard;