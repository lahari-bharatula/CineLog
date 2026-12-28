import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api.js";
import useMovieStatusStore from "../store/movieStatusStore.js";

const TMDB_IMG = "https://image.tmdb.org/t/p/w185";

function StatusDot({ movieId }) {
    const storeStatus = useMovieStatusStore((s) => s.getStatus(movieId));
    if (!storeStatus) return null;
    if (storeStatus.status === "WATCHED") {
        return <span className="text-[10px] text-green-400 font-medium">Watched</span>;
    }
    if (storeStatus.status === "WATCHLIST") {
        return <span className="text-[10px] text-yellow-400 font-medium">Watchlist</span>;
    }
    return null;
}

function ListDetailPage() {
    const { listId } = useParams();
    const [list, setList] = useState(null);
    const [movieDetails, setMovieDetails] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [editing, setEditing] = useState(false);
    const [editName, setEditName] = useState("");
    const [editDesc, setEditDesc] = useState("");
    const [saving, setSaving] = useState(false);

    async function fetchList() {
        setLoading(true);
        setError(null);
        try {
            const res = await api.get(`/lists/${listId}`);
            setList(res.data);
            for (const m of res.data.movies) {
                if (!movieDetails[m.movieId]) {
                    try {
                        const tmdbRes = await api.get(`/tmdb/movie/${m.movieId}`);
                        setMovieDetails((prev) => ({ ...prev, [m.movieId]: tmdbRes.data }));
                    } catch {
                        setMovieDetails((prev) => ({ ...prev, [m.movieId]: { title: `Movie #${m.movieId}` } }));
                    }
                }
            }
        } catch {
            setError("Failed to load list");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { fetchList(); }, [listId]);

    async function handleSaveEdit() {
        setSaving(true);
        try {
            const res = await api.patch(`/lists/${listId}`, { name: editName.trim(), description: editDesc.trim() || null });
            setList((l) => ({ ...l, name: res.data.name, description: res.data.description }));
            setEditing(false);
        } catch {
        } finally {
            setSaving(false);
        }
    }

    async function handleRemove(movieId) {
        try {
            await api.delete(`/lists/${listId}/movies/${movieId}`);
            setList((l) => ({ ...l, movies: l.movies.filter((m) => m.movieId !== movieId) }));
        } catch {
        }
    }

    async function handleMove(movieId, direction) {
        const movies = [...list.movies];
        const idx = movies.findIndex((m) => m.movieId === movieId);
        const target = idx + direction;
        if (target < 0 || target >= movies.length) return;
        [movies[idx], movies[target]] = [movies[target], movies[idx]];
        const movieIds = movies.map((m) => m.movieId);
        setList((l) => ({ ...l, movies: movies.map((m, i) => ({ ...m, position: i })) }));
        try {
            await api.patch(`/lists/${listId}/reorder`, { movieIds });
        } catch {
            fetchList();
        }
    }

    if (loading) {
        return (
            <div className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 w-48 bg-zinc-800 rounded" />
                    <div className="h-4 w-72 bg-zinc-800 rounded" />
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="flex gap-3 sm:gap-4">
                            <div className="w-11 sm:w-14 h-16 sm:h-20 bg-zinc-800 rounded-lg" />
                            <div className="flex-1 space-y-2 py-2"><div className="h-4 w-40 bg-zinc-800 rounded" /></div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (error) return <div className="max-w-3xl mx-auto px-4 py-8 sm:py-10 text-red-400">{error}</div>;
    if (!list) return null;

    return (
        <div className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
            <Link to="/lists" className="text-xs text-zinc-500 hover:text-zinc-300 mb-4 inline-block">&larr; All Lists</Link>

            {editing ? (
                <div className="space-y-3 mb-8">
                    <input value={editName} onChange={(e) => setEditName(e.target.value)} maxLength={100}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-lg text-zinc-200 font-semibold focus:outline-none focus:border-green-400" />
                    <textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} maxLength={500} rows={2}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-sm text-zinc-200 focus:outline-none focus:border-green-400 resize-none" />
                    <div className="flex gap-2">
                        <button onClick={handleSaveEdit} disabled={saving || !editName.trim()} className="px-4 py-1.5 bg-green-500 text-black text-sm rounded-lg font-medium hover:bg-green-400 transition disabled:opacity-50">Save</button>
                        <button onClick={() => setEditing(false)} className="px-4 py-1.5 border border-zinc-700 text-sm rounded-lg hover:bg-zinc-800 transition">Cancel</button>
                    </div>
                </div>
            ) : (
                <div className="mb-6 sm:mb-8">
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl sm:text-3xl font-bold">{list.name}</h1>
                        <button onClick={() => { setEditName(list.name); setEditDesc(list.description || ""); setEditing(true); }}
                            className="text-xs text-green-400 hover:underline">Edit</button>
                    </div>
                    {list.description && <p className="text-sm text-zinc-400 mt-2">{list.description}</p>}
                    <p className="text-xs text-zinc-600 mt-1">{list.movies.length} {list.movies.length === 1 ? "movie" : "movies"}</p>
                </div>
            )}

            {list.movies.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-zinc-400 mb-4">This list is empty</p>
                    <Link to="/explore" className="text-green-400 hover:text-green-300 font-semibold">Browse movies to add</Link>
                </div>
            ) : (
                <div className="space-y-1">
                    {list.movies.map((entry, idx) => {
                        const details = movieDetails[entry.movieId] || {};
                        return (
                            <div key={entry.movieId} className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-lg hover:bg-zinc-900 transition group">
                                <span className="text-xs text-zinc-600 w-5 text-right shrink-0">{idx + 1}</span>
                                <Link to={`/movie/${entry.movieId}`} className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                                    {details.poster_path ? (
                                        <img src={`${TMDB_IMG}${details.poster_path}`} alt="" className="w-10 h-15 sm:w-12 sm:h-18 object-cover rounded-lg shrink-0" />
                                    ) : (
                                        <div className="w-10 h-15 sm:w-12 sm:h-18 bg-zinc-800 rounded-lg shrink-0" />
                                    )}
                                    <div className="min-w-0">
                                        <h3 className="text-sm font-semibold truncate group-hover:text-green-400 transition">{details.title || `Movie #${entry.movieId}`}</h3>
                                        <div className="flex items-center gap-2">
                                            {details.release_date && <p className="text-xs text-zinc-500">{details.release_date.slice(0, 4)}</p>}
                                            <StatusDot movieId={entry.movieId} />
                                        </div>
                                    </div>
                                </Link>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition shrink-0">
                                    <button onClick={() => handleMove(entry.movieId, -1)} disabled={idx === 0}
                                        className="w-7 h-7 flex items-center justify-center text-zinc-500 hover:text-zinc-200 disabled:opacity-20" title="Move up">&#9650;</button>
                                    <button onClick={() => handleMove(entry.movieId, 1)} disabled={idx === list.movies.length - 1}
                                        className="w-7 h-7 flex items-center justify-center text-zinc-500 hover:text-zinc-200 disabled:opacity-20" title="Move down">&#9660;</button>
                                    <button onClick={() => handleRemove(entry.movieId)}
                                        className="w-7 h-7 flex items-center justify-center text-zinc-500 hover:text-red-400 ml-1" title="Remove">&#10005;</button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default ListDetailPage;
