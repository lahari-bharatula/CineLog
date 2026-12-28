import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";

function ListsPage() {
    const [lists, setLists] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [creating, setCreating] = useState(false);
    const [nameInput, setNameInput] = useState("");
    const [descInput, setDescInput] = useState("");
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState("");
    const [editDesc, setEditDesc] = useState("");
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);

    async function fetchLists() {
        setLoading(true);
        try {
            const res = await api.get("/lists");
            setLists(res.data);
        } catch {
            setError("Failed to load lists");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => { fetchLists(); }, []);

    async function handleCreate() {
        if (!nameInput.trim()) return;
        setSaving(true);
        try {
            await api.post("/lists", { name: nameInput.trim(), description: descInput.trim() || null });
            setCreating(false);
            setNameInput("");
            setDescInput("");
            fetchLists();
        } catch {
        } finally {
            setSaving(false);
        }
    }

    async function handleUpdate(listId) {
        setSaving(true);
        try {
            await api.patch(`/lists/${listId}`, { name: editName.trim(), description: editDesc.trim() || null });
            setEditingId(null);
            fetchLists();
        } catch {
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(listId) {
        try {
            await api.delete(`/lists/${listId}`);
            setConfirmDeleteId(null);
            fetchLists();
        } catch {
        }
    }

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-8 sm:py-10">
                <div className="animate-pulse space-y-4">
                    {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-zinc-800 rounded-xl" />)}
                </div>
            </div>
        );
    }

    if (error) return <div className="max-w-4xl mx-auto px-4 py-8 sm:py-10 text-red-400">{error}</div>;

    return (
        <div className="max-w-4xl mx-auto px-4 py-8 sm:py-10">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl sm:text-3xl font-bold">Your Lists</h1>
                {!creating && (
                    <button onClick={() => setCreating(true)} className="px-3 sm:px-4 py-2 bg-green-500 text-black text-xs sm:text-sm rounded-lg font-medium hover:bg-green-400 transition">
                        + New List
                    </button>
                )}
            </div>

            {creating && (
                <div className="mb-6 p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-3">
                    <input
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="List name"
                        maxLength={100}
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-2 text-sm text-zinc-200 focus:outline-none focus:border-green-400"
                    />
                    <textarea
                        value={descInput}
                        onChange={(e) => setDescInput(e.target.value)}
                        placeholder="Description (optional)"
                        maxLength={500}
                        rows={2}
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-2 text-sm text-zinc-200 focus:outline-none focus:border-green-400 resize-none"
                    />
                    <div className="flex gap-2">
                        <button onClick={handleCreate} disabled={saving || !nameInput.trim()} className="px-4 py-1.5 bg-green-500 text-black text-sm rounded-lg font-medium hover:bg-green-400 transition disabled:opacity-50">
                            {saving ? "Creating..." : "Create"}
                        </button>
                        <button onClick={() => setCreating(false)} className="px-4 py-1.5 border border-zinc-700 text-sm rounded-lg hover:bg-zinc-800 transition">Cancel</button>
                    </div>
                </div>
            )}

            {lists.length === 0 && !creating && (
                <div className="text-center py-16">
                    <p className="text-zinc-400 text-lg mb-4">You haven't created any lists yet</p>
                    <button onClick={() => setCreating(true)} className="text-green-400 hover:text-green-300 font-semibold">
                        Create your first list
                    </button>
                </div>
            )}

            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                {lists.map((list) => (
                    <div key={list.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                        {editingId === list.id ? (
                            <div className="space-y-2">
                                <input value={editName} onChange={(e) => setEditName(e.target.value)} maxLength={100}
                                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-2 text-sm text-zinc-200 focus:outline-none focus:border-green-400" />
                                <textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} maxLength={500} rows={2}
                                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-2 text-sm text-zinc-200 focus:outline-none focus:border-green-400 resize-none" />
                                <div className="flex gap-2">
                                    <button onClick={() => handleUpdate(list.id)} disabled={saving || !editName.trim()} className="px-3 py-1 bg-green-500 text-black text-xs rounded-lg font-medium hover:bg-green-400 transition disabled:opacity-50">Save</button>
                                    <button onClick={() => setEditingId(null)} className="px-3 py-1 border border-zinc-700 text-xs rounded-lg hover:bg-zinc-800 transition">Cancel</button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <Link to={`/lists/${list.id}`} className="block group">
                                    <h3 className="font-semibold text-base sm:text-lg group-hover:text-green-400 transition">{list.name}</h3>
                                    {list.description && <p className="text-sm text-zinc-500 mt-1 line-clamp-2">{list.description}</p>}
                                    <p className="text-xs text-zinc-600 mt-2">{list._count.movies} {list._count.movies === 1 ? "movie" : "movies"}</p>
                                </Link>
                                <div className="flex gap-3 mt-3">
                                    <button onClick={() => { setEditingId(list.id); setEditName(list.name); setEditDesc(list.description || ""); }}
                                        className="text-xs text-green-400 hover:underline">Edit</button>
                                    {confirmDeleteId === list.id ? (
                                        <span className="flex gap-2 text-xs">
                                            <button onClick={() => handleDelete(list.id)} className="text-red-400 hover:underline">Confirm</button>
                                            <button onClick={() => setConfirmDeleteId(null)} className="text-zinc-500 hover:underline">Cancel</button>
                                        </span>
                                    ) : (
                                        <button onClick={() => setConfirmDeleteId(list.id)} className="text-xs text-zinc-500 hover:text-red-400">Delete</button>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default ListsPage;
