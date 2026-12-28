import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api.js";
import useAuthStore from "../store/authStore.js";
import StarRating from "../components/StarRating.jsx";

const TMDB_IMG = "https://image.tmdb.org/t/p/w185";

function ProfilePage() {
    const { username } = useParams();
    const currentUser = useAuthStore((s) => s.user);
    const isOwner = currentUser?.username === username;

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [editingBio, setEditingBio] = useState(false);
    const [bioInput, setBioInput] = useState("");
    const [savingBio, setSavingBio] = useState(false);
    const [editingFavs, setEditingFavs] = useState(false);
    const [favSearch, setFavSearch] = useState("");
    const [favResults, setFavResults] = useState([]);
    const [pendingFavs, setPendingFavs] = useState([]);
    const [savingFavs, setSavingFavs] = useState(false);

    useEffect(() => {
        async function fetchProfile() {
            setLoading(true);
            setError(null);
            try {
                const res = await api.get(`/users/${username}/profile`);
                setProfile(res.data);
            } catch {
                setError("Could not load profile");
            } finally {
                setLoading(false);
            }
        }
        fetchProfile();
    }, [username]);

    async function saveBio() {
        setSavingBio(true);
        try {
            await api.patch("/users/profile", { bio: bioInput || null });
            setProfile((p) => ({ ...p, bio: bioInput || null }));
            setEditingBio(false);
        } catch {
        } finally {
            setSavingBio(false);
        }
    }

    async function searchFavorites(query) {
        setFavSearch(query);
        if (!query.trim()) { setFavResults([]); return; }
        try {
            const res = await api.get(`/tmdb/search/movie?query=${encodeURIComponent(query)}`);
            setFavResults(res.data.results?.slice(0, 6) || []);
        } catch {
            setFavResults([]);
        }
    }

    function addFavorite(movie) {
        if (pendingFavs.length >= 4) return;
        if (pendingFavs.some((f) => f.movieId === movie.id)) return;
        setPendingFavs([...pendingFavs, { movieId: movie.id, title: movie.title, poster: movie.poster_path }]);
        setFavSearch("");
        setFavResults([]);
    }

    function removePendingFav(movieId) {
        setPendingFavs(pendingFavs.filter((f) => f.movieId !== movieId));
    }

    async function saveFavorites() {
        setSavingFavs(true);
        try {
            const res = await api.put("/users/favorites", { favorites: pendingFavs });
            setProfile((p) => ({ ...p, favorites: res.data }));
            setEditingFavs(false);
        } catch {
        } finally {
            setSavingFavs(false);
        }
    }

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 w-48 bg-zinc-800 rounded" />
                    <div className="h-4 w-72 bg-zinc-800 rounded" />
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-zinc-800 rounded" />)}
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 text-center text-red-400">{error}</div>;
    }

    const { stats, ratingDistribution, recentMovies, favorites } = profile;
    const maxBar = Math.max(...Object.values(ratingDistribution), 1);

    return (
        <div className="max-w-4xl mx-auto px-4 py-8 sm:py-10 space-y-8 sm:space-y-10">
            {/* Header */}
            <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl font-bold">{profile.username}</h1>
                <p className="text-sm text-zinc-500">
                    Member since {new Date(profile.memberSince).toLocaleDateString("en-US", { year: "numeric", month: "long" })}
                </p>

                {editingBio ? (
                    <div className="space-y-2 mt-2">
                        <textarea
                            value={bioInput}
                            onChange={(e) => setBioInput(e.target.value)}
                            maxLength={500}
                            rows={3}
                            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-sm text-zinc-200 focus:outline-none focus:border-green-400 resize-none"
                            placeholder="Tell us about yourself..."
                        />
                        <div className="flex gap-2">
                            <button onClick={saveBio} disabled={savingBio} className="px-4 py-1.5 bg-green-500 text-black text-sm rounded-lg font-medium hover:bg-green-400 transition disabled:opacity-50">
                                {savingBio ? "Saving..." : "Save"}
                            </button>
                            <button onClick={() => setEditingBio(false)} className="px-4 py-1.5 border border-zinc-700 text-sm rounded-lg hover:bg-zinc-800 transition">Cancel</button>
                        </div>
                    </div>
                ) : (
                    <div className="mt-1">
                        {profile.bio ? (
                            <p className="text-zinc-300 text-sm">{profile.bio}</p>
                        ) : isOwner ? (
                            <p className="text-zinc-600 text-sm italic">No bio yet</p>
                        ) : null}
                        {isOwner && (
                            <button onClick={() => { setBioInput(profile.bio || ""); setEditingBio(true); }} className="text-xs text-green-400 hover:underline mt-1">
                                {profile.bio ? "Edit bio" : "Add bio"}
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {[
                    { label: "Watched", value: stats.totalWatched },
                    { label: "Watchlist", value: stats.totalWatchlist },
                    { label: "Avg Rating", value: stats.averageRating ? `${stats.averageRating} ★` : "—" },
                    { label: "Ratings", value: stats.totalRatings },
                ].map((s) => (
                    <div key={s.label} className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 sm:p-4 text-center">
                        <p className="text-xl sm:text-2xl font-bold text-green-400">{s.value}</p>
                        <p className="text-[10px] sm:text-xs text-zinc-500 mt-1">{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Rating Distribution */}
            {stats.totalRatings > 0 && (
                <div className="space-y-3">
                    <h2 className="text-base sm:text-lg font-semibold">Rating Distribution</h2>
                    <div className="flex items-end gap-0.5 sm:gap-1 h-24 sm:h-28">
                        {Object.entries(ratingDistribution).map(([rating, count]) => (
                            <div key={rating} className="flex flex-col items-center flex-1">
                                <div
                                    className="w-full bg-green-500/80 rounded-t"
                                    style={{ height: `${(count / maxBar) * 80}px`, minHeight: count > 0 ? "4px" : "0" }}
                                />
                                <span className="text-[9px] sm:text-[10px] text-zinc-500 mt-1">{rating}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Favorites */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h2 className="text-base sm:text-lg font-semibold">Favorite Movies</h2>
                    {isOwner && !editingFavs && (
                        <button
                            onClick={() => { setPendingFavs(favorites.map((f) => ({ movieId: f.movieId, title: f.title, poster: f.poster }))); setEditingFavs(true); }}
                            className="text-xs text-green-400 hover:underline"
                        >
                            {favorites.length > 0 ? "Edit" : "Add favorites"}
                        </button>
                    )}
                </div>

                {editingFavs ? (
                    <div className="space-y-3">
                        <div className="flex gap-2 sm:gap-3 flex-wrap">
                            {pendingFavs.map((f) => (
                                <div key={f.movieId} className="relative group">
                                    {f.poster ? (
                                        <img src={`${TMDB_IMG}${f.poster}`} alt={f.title} className="w-16 h-24 sm:w-20 sm:h-28 object-cover rounded-lg" />
                                    ) : (
                                        <div className="w-16 h-24 sm:w-20 sm:h-28 bg-zinc-800 rounded-lg flex items-center justify-center text-xs text-zinc-500">{f.title}</div>
                                    )}
                                    <button
                                        onClick={() => removePendingFav(f.movieId)}
                                        className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                                    >
                                        x
                                    </button>
                                </div>
                            ))}
                            {pendingFavs.length < 4 && (
                                <div className="w-16 h-24 sm:w-20 sm:h-28 border border-dashed border-zinc-700 rounded-lg flex items-center justify-center text-zinc-600 text-xs">+</div>
                            )}
                        </div>
                        {pendingFavs.length < 4 && (
                            <div className="relative">
                                <input
                                    value={favSearch}
                                    onChange={(e) => searchFavorites(e.target.value)}
                                    placeholder="Search for a movie..."
                                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-sm text-zinc-200 focus:outline-none focus:border-green-400"
                                />
                                {favResults.length > 0 && (
                                    <div className="absolute top-full left-0 right-0 mt-1 bg-zinc-900 border border-zinc-700 rounded-lg max-h-48 overflow-y-auto z-10">
                                        {favResults.map((m) => (
                                            <button key={m.id} onClick={() => addFavorite(m)} className="w-full flex items-center gap-2 p-2 hover:bg-zinc-800 text-left text-sm">
                                                {m.poster_path ? (
                                                    <img src={`${TMDB_IMG}${m.poster_path}`} alt="" className="w-8 h-12 object-cover rounded" />
                                                ) : (
                                                    <div className="w-8 h-12 bg-zinc-800 rounded" />
                                                )}
                                                <span className="truncate">{m.title} {m.release_date && <span className="text-zinc-500">({m.release_date.slice(0, 4)})</span>}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                        <div className="flex gap-2">
                            <button onClick={saveFavorites} disabled={savingFavs} className="px-4 py-1.5 bg-green-500 text-black text-sm rounded-lg font-medium hover:bg-green-400 transition disabled:opacity-50">
                                {savingFavs ? "Saving..." : "Save"}
                            </button>
                            <button onClick={() => setEditingFavs(false)} className="px-4 py-1.5 border border-zinc-700 text-sm rounded-lg hover:bg-zinc-800 transition">Cancel</button>
                        </div>
                    </div>
                ) : favorites.length > 0 ? (
                    <div className="flex gap-3 sm:gap-4">
                        {favorites.map((f) => (
                            <Link key={f.movieId} to={`/movie/${f.movieId}`} className="group">
                                {f.poster ? (
                                    <img src={`${TMDB_IMG}${f.poster}`} alt={f.title} className="w-20 h-30 sm:w-24 sm:h-36 object-cover rounded-lg group-hover:ring-2 ring-green-400 transition" />
                                ) : (
                                    <div className="w-20 h-30 sm:w-24 sm:h-36 bg-zinc-800 rounded-lg flex items-center justify-center text-xs text-zinc-500 group-hover:ring-2 ring-green-400 transition">{f.title}</div>
                                )}
                            </Link>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-zinc-600">{isOwner ? "Pin up to 4 favorite movies" : "No favorites yet"}</p>
                )}
            </div>

            {/* Recent */}
            {recentMovies.length > 0 && (
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base sm:text-lg font-semibold">Recently Watched</h2>
                        {isOwner && <Link to="/diary" className="text-xs text-green-400 hover:underline">View diary</Link>}
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
                        {recentMovies.map((m) => (
                            <Link key={m.movieId} to={`/movie/${m.movieId}`} className="group space-y-1">
                                {m.poster ? (
                                    <img src={`${TMDB_IMG}${m.poster}`} alt={m.title} className="w-full aspect-[2/3] object-cover rounded-lg group-hover:ring-2 ring-green-400 transition" />
                                ) : (
                                    <div className="w-full aspect-[2/3] bg-zinc-800 rounded-lg flex items-center justify-center text-xs text-zinc-500">{m.title}</div>
                                )}
                                {m.rating && (
                                    <div className="flex justify-center">
                                        <StarRating rating={m.rating} readOnly size="sm" />
                                    </div>
                                )}
                                {m.watchedAt && (
                                    <p className="text-[10px] text-zinc-600 text-center">
                                        {new Date(m.watchedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                                    </p>
                                )}
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default ProfilePage;
