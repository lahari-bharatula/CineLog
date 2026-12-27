import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import authenticateUser from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";
import { profileUpdateSchema, favoritesSchema } from "../validation/schemas.js";

const prisma = new PrismaClient();
const router = Router();

router.get("/:username/profile", async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { username: req.params.username },
            select: {
                id: true,
                username: true,
                bio: true,
                createdAt: true,
                movies: {
                    select: {
                        movieId: true,
                        title: true,
                        poster: true,
                        status: true,
                        rating: true,
                        watchedAt: true,
                        createdAt: true,
                    },
                    orderBy: { createdAt: "desc" },
                },
                favorites: {
                    select: {
                        movieId: true,
                        title: true,
                        poster: true,
                        position: true,
                    },
                    orderBy: { position: "asc" },
                },
            },
        });

        if (!user) return res.status(404).json({ message: "User not found" });

        const watched = user.movies.filter((m) => m.status === "WATCHED");
        const watchlist = user.movies.filter((m) => m.status === "WATCHLIST");
        const ratings = watched.filter((m) => m.rating !== null).map((m) => m.rating);

        const ratingDistribution = {};
        for (let r = 0.5; r <= 5; r += 0.5) {
            ratingDistribution[r] = ratings.filter((v) => v === r).length;
        }

        res.json({
            username: user.username,
            bio: user.bio,
            memberSince: user.createdAt,
            stats: {
                totalWatched: watched.length,
                totalWatchlist: watchlist.length,
                averageRating: ratings.length ? +(ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : null,
                totalRatings: ratings.length,
            },
            ratingDistribution,
            recentMovies: watched.slice(0, 6),
            favorites: user.favorites,
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
});

router.patch("/profile", authenticateUser, validate(profileUpdateSchema), async (req, res) => {
    try {
        const { bio } = req.body;
        const updated = await prisma.user.update({
            where: { id: req.user.userId },
            data: { bio },
            select: { id: true, username: true, bio: true },
        });
        res.json(updated);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
});

router.put("/favorites", authenticateUser, validate(favoritesSchema), async (req, res) => {
    try {
        const { favorites } = req.body;
        const userId = req.user.userId;

        await prisma.$transaction(async (tx) => {
            await tx.favoriteMovie.deleteMany({ where: { userId } });
            if (favorites.length > 0) {
                await tx.favoriteMovie.createMany({
                    data: favorites.map((f, i) => ({
                        movieId: f.movieId,
                        title: f.title,
                        poster: f.poster || null,
                        position: i,
                        userId,
                    })),
                });
            }
        });

        const updated = await prisma.favoriteMovie.findMany({
            where: { userId },
            orderBy: { position: "asc" },
            select: { movieId: true, title: true, poster: true, position: true },
        });

        res.json(updated);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Server error" });
    }
});

export default router;
