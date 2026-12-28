import { useEffect, useState, useRef } from "react";
import tmdb from "../services/tmdb";
import MovieRow from "../components/MovieRow";
import SearchBar from "../components/SearchBar";

function ExplorePage() {
    const [trending, setTrending] = useState([]);
    const [popular, setPopular] = useState([]);
    const [topRated, setTopRated] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedQuery, setDebouncedQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const debounceTimer = useRef(null);

    function handleSearchChange(e) {
        const value = e.target.value;
        setSearchQuery(value);
        if (debounceTimer.current) clearTimeout(debounceTimer.current);
        debounceTimer.current = setTimeout(() => setDebouncedQuery(value), 300);
    }

    useEffect(() => {
        return () => { if (debounceTimer.current) clearTimeout(debounceTimer.current); };
    }, []);

    useEffect(() => {
        async function fetchMovies() {
            try {
                const [trendingRes, popularRes, topRatedRes] = await Promise.all([
                    tmdb.get("/trending/movie/week"),
                    tmdb.get("/movie/popular"),
                    tmdb.get("/movie/top_rated"),
                ]);
                setTrending(trendingRes.data.results);
                setPopular(popularRes.data.results);
                setTopRated(topRatedRes.data.results);
            } catch (error) {
                console.error(error);
            }
        }
        fetchMovies();
    }, []);

    useEffect(() => {
        async function searchMovies() {
            if (debouncedQuery.trim() === "") {
                setSearchResults([]);
                return;
            }
            try {
                const response = await tmdb.get(`/search/movie?query=${encodeURIComponent(debouncedQuery)}`);
                setSearchResults(response.data.results);
            } catch (error) {
                console.error(error);
            }
        }
        searchMovies();
    }, [debouncedQuery]);

    return (
        <div className="px-4 sm:px-8 py-8 sm:py-10 text-white">
            <SearchBar value={searchQuery} onChange={handleSearchChange} />

            {searchResults.length > 0 ? (
                <MovieRow title={`Search Results for "${searchQuery}"`} movies={searchResults} />
            ) : (
                <>
                    <MovieRow title="Trending This Week" movies={trending} />
                    <MovieRow title="Popular Movies" movies={popular} />
                    <MovieRow title="Top Rated" movies={topRated} />
                </>
            )}
        </div>
    );
}

export default ExplorePage;
