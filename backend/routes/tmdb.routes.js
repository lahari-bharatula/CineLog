import { Router } from "express";
import { tmdbFetch } from "../lib/tmdb.js";

const router = Router();

router.get("/trending/movie/week", async (req, res) => {
    try {
        const data = await tmdbFetch("/trending/movie/week");
        res.json(data);
    } catch (err) {
        res.status(err.status || 500).json({ message: err.message });
    }
});

router.get("/movie/popular", async (req, res) => {
    try {
        const data = await tmdbFetch("/movie/popular");
        res.json(data);
    } catch (err) {
        res.status(err.status || 500).json({ message: err.message });
    }
});

router.get("/movie/top_rated", async (req, res) => {
    try {
        const data = await tmdbFetch("/movie/top_rated");
        res.json(data);
    } catch (err) {
        res.status(err.status || 500).json({ message: err.message });
    }
});

router.get("/search/movie", async (req, res) => {
    try {
        const query = req.query.query;
        if (!query) return res.status(400).json({ message: "query parameter is required" });
        const data = await tmdbFetch(`/search/movie?query=${encodeURIComponent(query)}`);
        res.json(data);
    } catch (err) {
        res.status(err.status || 500).json({ message: err.message });
    }
});

router.get("/movie/:id", async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) return res.status(400).json({ message: "Invalid movie ID" });
        const data = await tmdbFetch(`/movie/${id}?append_to_response=credits`);
        res.json(data);
    } catch (err) {
        res.status(err.status || 500).json({ message: err.message });
    }
});

export default router;
