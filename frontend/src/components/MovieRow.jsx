import MovieCard from "./MovieCard";

function MovieRow({ title, movies }) {

    return (
        <section className="mb-14">

            <h1 className="text-3xl font-bold mb-6">
                {title}
            </h1>

            <div className="flex gap-6 overflow-x-scroll scrollbar-hide">

                {movies.map((movie) => (

                    <MovieCard
                        key={movie.id}
                        movie={movie}
                    />

                ))}

            </div>

        </section>
    );
}

export default MovieRow;