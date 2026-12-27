import { Router } from "express";
import { tmdbFetch } from "../lib/tmdb.js";

const router = Router();

function handleTmdbError(err, res) {
    const status = err.status || 502;
    const message = err.status ? err.message : "TMDB service unavailable";
    if (!err.status) console.error("TMDB unexpected error:", err.message);
    res.status(status).json({ message });
}

router.get("/trending/movie/week", async (req, res) => {
    try {
        const data = await tmdbFetch("/trending/movie/week");
        res.json(data);
    } catch (err) {
        handleTmdbError(err, res);
    }
});

router.get("/movie/popular", async (req, res) => {
    try {
        const data = await tmdbFetch("/movie/popular");
        res.json(data);
    } catch (err) {
        handleTmdbError(err, res);
    }
});

router.get("/movie/top_rated", async (req, res) => {
    try {
        const data = await tmdbFetch("/movie/top_rated");
        res.json(data);
    } catch (err) {
        handleTmdbError(err, res);
    }
});

router.get("/search/movie", async (req, res) => {
    try {
        const query = req.query.query;
        if (!query) return res.status(400).json({ message: "query parameter is required" });
        const data = await tmdbFetch(`/search/movie?query=${encodeURIComponent(query)}`);
        res.json(data);
    } catch (err) {
        handleTmdbError(err, res);
    }
});

router.get("/movie/:id", async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) return res.status(400).json({ message: "Invalid movie ID" });
        const data = await tmdbFetch(`/movie/${id}?append_to_response=credits`);
        res.json(data);
    } catch (err) {
        handleTmdbError(err, res);
    }
});

export default router;
