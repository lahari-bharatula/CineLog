const TMDB_BASE = "https://api.themoviedb.org/3";
const TOKEN = process.env.TMDB_ACCESS_TOKEN;

export async function tmdbFetch(path) {
    if (!TOKEN) {
        throw new Error("TMDB_ACCESS_TOKEN is not configured");
    }

    const url = `${TMDB_BASE}${path}`;
    const res = await fetch(url, {
        headers: { Authorization: `Bearer ${TOKEN}` }
    });

    if (!res.ok) {
        const err = new Error(`TMDB API error: ${res.status}`);
        err.status = res.status === 404 ? 404 : 502;
        throw err;
    }

    return res.json();
}
