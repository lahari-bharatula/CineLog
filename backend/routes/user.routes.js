import { Router } from "express";
import prisma from "../lib/prisma.js";
import authenticateUser from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";
import { profileUpdateSchema, favoritesSchema } from "../validation/schemas.js";
const router = Router();

router.get("/:username/profile", async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { username: req.params.username },
            select: { id: true, username: true, bio: true, createdAt: true },
        });

        if (!user) return res.status(404).json({ message: "User not found" });

        const [watchedCount, watchlistCount, ratingAgg, recentMovies, favorites] = await Promise.all([
            prisma.userMovie.count({ where: { userId: user.id, status: "WATCHED" } }),
            prisma.userMovie.count({ where: { userId: user.id, status: "WATCHLIST" } }),
            prisma.userMovie.aggregate({
                where: { userId: user.id, status: "WATCHED", rating: { not: null } },
                _avg: { rating: true },
                _count: { rating: true },
            }),
            prisma.userMovie.findMany({
                where: { userId: user.id, status: "WATCHED" },
                orderBy: { createdAt: "desc" },
                take: 6,
                select: { movieId: true, title: true, poster: true, rating: true, watchedAt: true },
            }),
            prisma.favoriteMovie.findMany({
                where: { userId: user.id },
                orderBy: { position: "asc" },
                select: { movieId: true, title: true, poster: true, position: true },
            }),
        ]);

        const ratedMovies = await prisma.userMovie.findMany({
            where: { userId: user.id, status: "WATCHED", rating: { not: null } },
            select: { rating: true },
        });

        const ratingDistribution = {};
        for (let r = 0.5; r <= 5; r += 0.5) {
            ratingDistribution[r] = 0;
        }
        for (const m of ratedMovies) {
            if (ratingDistribution[m.rating] !== undefined) {
                ratingDistribution[m.rating]++;
            }
        }

        res.json({
            username: user.username,
            bio: user.bio,
            memberSince: user.createdAt,
            stats: {
                totalWatched: watchedCount,
                totalWatchlist: watchlistCount,
                averageRating: ratingAgg._avg.rating ? +ratingAgg._avg.rating.toFixed(1) : null,
                totalRatings: ratingAgg._count.rating,
            },
            ratingDistribution,
            recentMovies,
            favorites,
        });
    } catch (error) {
        console.error(error);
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
        console.error(error);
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
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

export default router;
