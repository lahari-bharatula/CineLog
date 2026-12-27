import express from "express";

import prisma from "../lib/prisma.js";

import authenticateUser from "../middleware/auth.middleware.js";
import { movieActionSchema, movieIdParamSchema, ratingSchema, watchedDateSchema, reviewSchema } from "../validation/schemas.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();


// ADD TO WATCHLIST

router.post("/watchlist", authenticateUser, validate(movieActionSchema), async (req, res) => {

    try {

        const { movieId, title, poster } = req.body;

        const existingMovie = await prisma.userMovie.findFirst({
            where: {
                movieId,
                userId: req.user.userId
            }
        });

        // movie already exists

        if (existingMovie) {

            // already in watchlist

            if (existingMovie.status === "WATCHLIST") {

                return res.status(400).json({
                    message: "Movie already in watchlist"
                });
            }

            // move back from watched → watchlist

            const updatedMovie = await prisma.userMovie.update({
                where: {
                    id: existingMovie.id
                },
                data: {
                    status: "WATCHLIST"
                }
            });

            return res.json(updatedMovie);
        }

        // create new movie

        const movie = await prisma.userMovie.create({
            data: {
                movieId,
                title,
                poster,

                status: "WATCHLIST",

                userId: req.user.userId
            }
        });

        res.status(201).json(movie);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// MARK AS WATCHED

router.post("/watched", authenticateUser, validate(movieActionSchema), async (req, res) => {

    try {

        const { movieId, title, poster } = req.body;

        const existingMovie = await prisma.userMovie.findFirst({
            where: {
                movieId,
                userId: req.user.userId
            }
        });

        // movie already exists

        if (existingMovie) {

            // already watched

            if (existingMovie.status === "WATCHED") {

                return res.status(400).json({
                    message: "Movie already marked as watched"
                });
            }

            // move from watchlist → watched

            const updatedMovie = await prisma.userMovie.update({
                where: {
                    id: existingMovie.id
                },
                data: {
                    status: "WATCHED",
                    watchedAt: new Date()
                }
            });

            return res.json(updatedMovie);
        }

        // create directly as watched

        const movie = await prisma.userMovie.create({
            data: {
                movieId,
                title,
                poster,

                status: "WATCHED",
                watchedAt: new Date(),

                userId: req.user.userId
            }
        });

        res.status(201).json(movie);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// GET WATCHLIST

router.get("/watchlist", authenticateUser, async (req, res) => {

    try {

        const movies = await prisma.userMovie.findMany({
            where: {
                userId: req.user.userId,
                status: "WATCHLIST"
            }
        });

        res.json(movies);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// GET WATCHED

router.get("/watched", authenticateUser, async (req, res) => {

    try {

        const movies = await prisma.userMovie.findMany({
            where: {
                userId: req.user.userId,
                status: "WATCHED"
            }
        });

        res.json(movies);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// DIARY

router.get("/diary", authenticateUser, async (req, res) => {

    try {

        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20));
        const year = req.query.year ? parseInt(req.query.year) : null;
        const month = req.query.month ? parseInt(req.query.month) : null;

        if (year !== null && (isNaN(year) || year < 1900 || year > 2100)) {
            return res.status(400).json({ message: "Invalid year" });
        }
        if (month !== null && (isNaN(month) || month < 1 || month > 12)) {
            return res.status(400).json({ message: "Invalid month" });
        }
        if (month !== null && year === null) {
            return res.status(400).json({ message: "Month filter requires year" });
        }

        const where = {
            userId: req.user.userId,
            status: "WATCHED",
            watchedAt: { not: null },
        };

        if (year !== null) {
            const start = month !== null
                ? new Date(Date.UTC(year, month - 1, 1))
                : new Date(Date.UTC(year, 0, 1));
            const end = month !== null
                ? new Date(Date.UTC(year, month, 1))
                : new Date(Date.UTC(year + 1, 0, 1));
            where.watchedAt = { gte: start, lt: end };
        }

        const [entries, total] = await Promise.all([
            prisma.userMovie.findMany({
                where,
                orderBy: { watchedAt: "desc" },
                skip: (page - 1) * limit,
                take: limit,
                select: {
                    movieId: true,
                    title: true,
                    poster: true,
                    rating: true,
                    watchedAt: true,
                    review: true,
                },
            }),
            prisma.userMovie.count({ where }),
        ]);

        res.json({
            entries,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// RATE MOVIE

router.patch("/:movieId/rating", authenticateUser, validate(movieIdParamSchema, "params"), validate(ratingSchema), async (req, res) => {

    try {

        const movieId = req.params.movieId;
        const { rating } = req.body;

        const userMovie = await prisma.userMovie.findFirst({
            where: {
                movieId,
                userId: req.user.userId
            }
        });

        if (!userMovie) {
            return res.status(404).json({
                message: "Movie not found in your library"
            });
        }

        if (userMovie.status !== "WATCHED") {
            return res.status(400).json({
                message: "You can only rate movies you have watched"
            });
        }

        const updated = await prisma.userMovie.update({
            where: { id: userMovie.id },
            data: { rating }
        });

        res.json(updated);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// UPDATE WATCHED DATE

router.patch("/:movieId/watched-date", authenticateUser, validate(movieIdParamSchema, "params"), validate(watchedDateSchema), async (req, res) => {

    try {

        const movieId = req.params.movieId;
        const { watchedAt } = req.body;

        const userMovie = await prisma.userMovie.findFirst({
            where: {
                movieId,
                userId: req.user.userId
            }
        });

        if (!userMovie) {
            return res.status(404).json({
                message: "Movie not found in your library"
            });
        }

        if (userMovie.status !== "WATCHED") {
            return res.status(400).json({
                message: "You can only set watched date for movies you have watched"
            });
        }

        const updated = await prisma.userMovie.update({
            where: { id: userMovie.id },
            data: { watchedAt: new Date(watchedAt) }
        });

        res.json(updated);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// CREATE/UPDATE REVIEW

router.put("/:movieId/review", authenticateUser, validate(movieIdParamSchema, "params"), validate(reviewSchema), async (req, res) => {

    try {

        const movieId = req.params.movieId;
        const { review } = req.body;

        const userMovie = await prisma.userMovie.findFirst({
            where: { movieId, userId: req.user.userId }
        });

        if (!userMovie) {
            return res.status(404).json({ message: "Movie not found in your library" });
        }

        if (userMovie.status !== "WATCHED") {
            return res.status(400).json({ message: "You can only review movies you have watched" });
        }

        const updated = await prisma.userMovie.update({
            where: { id: userMovie.id },
            data: { review }
        });

        res.json(updated);

    } catch (error) {

        console.error(error);

        res.status(500).json({ message: "Server error" });
    }
});


// DELETE REVIEW

router.delete("/:movieId/review", authenticateUser, validate(movieIdParamSchema, "params"), async (req, res) => {

    try {

        const movieId = req.params.movieId;

        const userMovie = await prisma.userMovie.findFirst({
            where: { movieId, userId: req.user.userId }
        });

        if (!userMovie) {
            return res.status(404).json({ message: "Movie not found in your library" });
        }

        const updated = await prisma.userMovie.update({
            where: { id: userMovie.id },
            data: { review: null }
        });

        res.json(updated);

    } catch (error) {

        console.error(error);

        res.status(500).json({ message: "Server error" });
    }
});


// REMOVE MOVIE

router.delete("/:movieId", authenticateUser, validate(movieIdParamSchema, "params"), async (req, res) => {

    try {

        const movieId = req.params.movieId;

        await prisma.userMovie.deleteMany({
            where: {
                movieId,
                userId: req.user.userId
            }
        });

        res.json({
            message: "Movie removed"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


export default router;