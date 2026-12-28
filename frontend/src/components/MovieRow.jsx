import MovieCard from "./MovieCard";

function MovieRow({ title, movies }) {
    return (
        <section className="mb-10 sm:mb-14">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-4 sm:mb-6">
                {title}
            </h1>
            <div className="flex gap-3 sm:gap-4 md:gap-6 overflow-x-auto pb-2 scrollbar-hide">
                {movies.map((movie) => (
                    <MovieCard key={movie.id} movie={movie} />
                ))}
            </div>
        </section>
    );
}

export default MovieRow;
