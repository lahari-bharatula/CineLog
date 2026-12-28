import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import StarRating from "../components/StarRating.jsx";

const TMDB_IMG = "https://image.tmdb.org/t/p/w185";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 10 }, (_, i) => currentYear - i);

function DiaryPage() {
    const [entries, setEntries] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [year, setYear] = useState("");
    const [month, setMonth] = useState("");
    const [page, setPage] = useState(1);

    useEffect(() => {
        async function fetchDiary() {
            setLoading(true);
            setError(null);
            try {
                const params = new URLSearchParams({ page, limit: 20 });
                if (year) params.set("year", year);
                if (year && month) params.set("month", month);
                const res = await api.get(`/movies/diary?${params}`);
                setEntries(res.data.entries);
                setPagination(res.data.pagination);
            } catch {
                setError("Failed to load diary");
            } finally {
                setLoading(false);
            }
        }
        fetchDiary();
    }, [page, year, month]);

    function handleYearChange(val) {
        setYear(val);
        if (!val) setMonth("");
        setPage(1);
    }

    function handleMonthChange(val) {
        setMonth(val);
        setPage(1);
    }

    function clearFilters() {
        setYear("");
        setMonth("");
        setPage(1);
    }

    function formatDate(dateStr) {
        const d = new Date(dateStr);
        return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
    }

    function formatDateShort(dateStr) {
        const d = new Date(dateStr);
        return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    }

    return (
        <div className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
            <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">Diary</h1>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-6">
                <select
                    value={year}
                    onChange={(e) => handleYearChange(e.target.value)}
                    className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-zinc-200 focus:outline-none focus:border-green-400"
                >
                    <option value="">All years</option>
                    {YEARS.map((y) => (
                        <option key={y} value={y}>{y}</option>
                    ))}
                </select>
                {year && (
                    <select
                        value={month}
                        onChange={(e) => handleMonthChange(e.target.value)}
                        className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-zinc-200 focus:outline-none focus:border-green-400"
                    >
                        <option value="">All months</option>
                        {MONTHS.map((m, i) => (
                            <option key={i} value={i + 1}>{m}</option>
                        ))}
                    </select>
                )}
                {(year || month) && (
                    <button onClick={clearFilters} className="text-xs text-zinc-500 hover:text-zinc-300 transition">Clear filters</button>
                )}
            </div>

            {loading && (
                <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="flex gap-3 sm:gap-4 animate-pulse">
                            <div className="w-12 sm:w-16 h-18 sm:h-24 bg-zinc-800 rounded-lg shrink-0" />
                            <div className="flex-1 space-y-2 py-2">
                                <div className="h-4 w-36 sm:w-48 bg-zinc-800 rounded" />
                                <div className="h-3 w-24 sm:w-32 bg-zinc-800 rounded" />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {error && <p className="text-red-400">{error}</p>}

            {!loading && !error && entries.length === 0 && (
                <div className="text-center py-16">
                    <p className="text-zinc-400 text-lg mb-4">
                        {year ? "No movies watched in this period" : "Your diary is empty"}
                    </p>
                    {!year && (
                        <Link to="/explore" className="text-green-400 hover:text-green-300 font-semibold">Explore movies</Link>
                    )}
                </div>
            )}

            {!loading && entries.length > 0 && (
                <div className="space-y-1">
                    {entries.map((entry) => (
                        <Link
                            key={entry.movieId}
                            to={`/movie/${entry.movieId}`}
                            className="flex items-center gap-3 sm:gap-4 p-2.5 sm:p-3 rounded-lg hover:bg-zinc-900 transition group"
                        >
                            {entry.poster ? (
                                <img src={`${TMDB_IMG}${entry.poster}`} alt={entry.title} className="w-11 h-16 sm:w-14 sm:h-20 object-cover rounded-lg shrink-0" />
                            ) : (
                                <div className="w-11 h-16 sm:w-14 sm:h-20 bg-zinc-800 rounded-lg shrink-0 flex items-center justify-center text-zinc-600 text-xs">?</div>
                            )}
                            <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-sm group-hover:text-green-400 transition truncate">{entry.title}</h3>
                                {entry.rating !== null && (
                                    <div className="mt-0.5">
                                        <StarRating rating={entry.rating} readOnly size="sm" />
                                    </div>
                                )}
                                {entry.review && (
                                    <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1 hidden sm:block">{entry.review}</p>
                                )}
                            </div>
                            <span className="text-[10px] sm:text-xs text-zinc-500 shrink-0">
                                <span className="hidden sm:inline">{formatDate(entry.watchedAt)}</span>
                                <span className="sm:hidden">{formatDateShort(entry.watchedAt)}</span>
                            </span>
                        </Link>
                    ))}
                </div>
            )}

            {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 sm:gap-4 mt-8">
                    <button
                        onClick={() => setPage((p) => p - 1)}
                        disabled={page <= 1}
                        className="px-3 sm:px-4 py-1.5 border border-zinc-700 rounded-lg text-sm hover:bg-zinc-800 transition disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        Prev
                    </button>
                    <span className="text-xs sm:text-sm text-zinc-500">
                        {pagination.page} / {pagination.totalPages}
                    </span>
                    <button
                        onClick={() => setPage((p) => p + 1)}
                        disabled={page >= pagination.totalPages}
                        className="px-3 sm:px-4 py-1.5 border border-zinc-700 rounded-lg text-sm hover:bg-zinc-800 transition disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}

export default DiaryPage;
