function MovieCard({movie}){
    const imageUrl= `https://image.tmdb.org/t/p/w500/${movie.poster_path}`;
    return(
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
    );
}
export default MovieCard;