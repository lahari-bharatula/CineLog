const TMDB_BASE = "https://api.themoviedb.org/3";
const TIMEOUT_MS = 10000;
const MAX_RETRIES = 2;
const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);

export async function tmdbFetch(path) {
    const token = process.env.TMDB_ACCESS_TOKEN;
    if (!token) {
        const err = new Error("TMDB_ACCESS_TOKEN is not configured");
        err.status = 503;
        throw err;
    }

    const url = `${TMDB_BASE}${path}`;
    let lastError;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

            const res = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` },
                signal: controller.signal,
            });

            clearTimeout(timer);

            if (res.ok) {
                return await res.json();
            }

            if (res.status === 401) {
                const err = new Error("TMDB authentication failed");
                err.status = 502;
                throw err;
            }

            if (RETRYABLE_STATUSES.has(res.status) && attempt < MAX_RETRIES) {
                const delay = res.status === 429 ? 1500 : 500 * (attempt + 1);
                await new Promise((r) => setTimeout(r, delay));
                lastError = new Error(`TMDB returned ${res.status}`);
                lastError.status = 502;
                continue;
            }

            const err = new Error(`TMDB error: ${res.status}`);
            err.status = res.status === 404 ? 404 : 502;
            throw err;
        } catch (e) {
            if (e.status) throw e;

            if (e.name === "AbortError") {
                lastError = new Error("TMDB request timed out");
                lastError.status = 504;
            } else {
                lastError = new Error("Failed to reach TMDB");
                lastError.status = 502;
            }

            if (attempt < MAX_RETRIES) {
                await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
                continue;
            }
        }
    }

    throw lastError;
}
