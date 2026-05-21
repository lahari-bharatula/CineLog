import { useEffect, useState } from "react";

import tmdb from "../services/tmdb";

import MovieRow from "../components/MovieRow";
import SearchBar from "../components/SearchBar";

function ExplorePage() {

    const [trending, setTrending] = useState([]);
    const [popular, setPopular] = useState([]);
    const [topRated, setTopRated] = useState([]);

    const [searchQuery, setSearchQuery] = useState("");

    const [searchResults, setSearchResults] = useState([]);

    useEffect(() => {

        async function fetchMovies() {

            try {

                const trendingResponse =
                    await tmdb.get("/trending/movie/week");

                const popularResponse =
                    await tmdb.get("/movie/popular");

                const topRatedResponse =
                    await tmdb.get("/movie/top_rated");

                setTrending(trendingResponse.data.results);

                setPopular(popularResponse.data.results);

                setTopRated(topRatedResponse.data.results);

            } catch (error) {

                console.log(error);

            }
        }

        fetchMovies();

    }, []);

    useEffect(() => {

        async function searchMovies() {

            if (searchQuery.trim() === "") {

                setSearchResults([]);

                return;
            }

            try {

                const response = await tmdb.get(
                    `/search/movie?query=${searchQuery}`
                );

                setSearchResults(response.data.results);

            } catch (error) {

                console.log(error);

            }
        }

        searchMovies();

    }, [searchQuery]);

    return (
        <div className="px-8 py-10 text-white">

            <SearchBar
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />

            {searchResults.length > 0 ? (

                <MovieRow
                    title={`Search Results for "${searchQuery}"`}
                    movies={searchResults}
                />

            ) : (

                <>
                    <MovieRow
                        title="Trending This Week"
                        movies={trending}
                    />

                    <MovieRow
                        title="Popular Movies"
                        movies={popular}
                    />

                    <MovieRow
                        title="Top Rated"
                        movies={topRated}
                    />
                </>

            )}

        </div>
    );
}

export default ExplorePage;