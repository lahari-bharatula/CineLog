import express from "express";

import prisma from "../lib/prisma.js";

import authenticateUser from "../middleware/auth.middleware.js";

const router = express.Router();


// ADD TO WATCHLIST

router.post("/watchlist", authenticateUser, async (req, res) => {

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

        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// MARK AS WATCHED

router.post("/watched", authenticateUser, async (req, res) => {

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
                    status: "WATCHED"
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

                userId: req.user.userId
            }
        });

        res.status(201).json(movie);

    } catch (error) {

        console.log(error);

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

        console.log(error);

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

        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


// REMOVE MOVIE

router.delete("/:movieId", authenticateUser, async (req, res) => {

    try {

        const movieId = parseInt(req.params.movieId);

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

        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});


export default router;