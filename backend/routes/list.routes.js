import { Router } from "express";
import prisma from "../lib/prisma.js";
import authenticateUser from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";
import {
    createListSchema,
    updateListSchema,
    listIdParamSchema,
    addListMovieSchema,
    reorderListSchema,
    movieIdParamSchema,
} from "../validation/schemas.js";

const router = Router();

async function findOwnedList(listId, userId) {
    const list = await prisma.userList.findUnique({ where: { id: listId } });
    if (!list || list.userId !== userId) return null;
    return list;
}


router.post("/", authenticateUser, validate(createListSchema), async (req, res) => {
    try {
        const count = await prisma.userList.count({ where: { userId: req.user.userId } });
        if (count >= 50) {
            return res.status(400).json({ message: "You can have at most 50 lists" });
        }

        const list = await prisma.userList.create({
            data: {
                name: req.body.name,
                description: req.body.description || null,
                userId: req.user.userId,
            },
        });

        res.status(201).json(list);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});


router.get("/", authenticateUser, async (req, res) => {
    try {
        const lists = await prisma.userList.findMany({
            where: { userId: req.user.userId },
            orderBy: { updatedAt: "desc" },
            include: {
                _count: { select: { movies: true } },
                movies: {
                    orderBy: { position: "asc" },
                    take: 4,
                    select: { movieId: true },
                },
            },
        });

        res.json(lists);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});


router.get("/:listId", authenticateUser, validate(listIdParamSchema, "params"), async (req, res) => {
    try {
        const list = await findOwnedList(req.params.listId, req.user.userId);
        if (!list) return res.status(404).json({ message: "List not found" });

        const movies = await prisma.listMovie.findMany({
            where: { listId: list.id },
            orderBy: { position: "asc" },
            select: { movieId: true, position: true, createdAt: true },
        });

        res.json({ ...list, movies });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});


router.patch("/:listId", authenticateUser, validate(listIdParamSchema, "params"), validate(updateListSchema), async (req, res) => {
    try {
        const list = await findOwnedList(req.params.listId, req.user.userId);
        if (!list) return res.status(404).json({ message: "List not found" });

        const data = {};
        if (req.body.name !== undefined) data.name = req.body.name;
        if (req.body.description !== undefined) data.description = req.body.description;

        const updated = await prisma.userList.update({ where: { id: list.id }, data });
        res.json(updated);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});


router.delete("/:listId", authenticateUser, validate(listIdParamSchema, "params"), async (req, res) => {
    try {
        const list = await findOwnedList(req.params.listId, req.user.userId);
        if (!list) return res.status(404).json({ message: "List not found" });

        await prisma.userList.delete({ where: { id: list.id } });
        res.json({ message: "List deleted" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});


router.post("/:listId/movies", authenticateUser, validate(listIdParamSchema, "params"), validate(addListMovieSchema), async (req, res) => {
    try {
        const list = await findOwnedList(req.params.listId, req.user.userId);
        if (!list) return res.status(404).json({ message: "List not found" });

        const existing = await prisma.listMovie.findUnique({
            where: { listId_movieId: { listId: list.id, movieId: req.body.movieId } },
        });
        if (existing) return res.status(400).json({ message: "Movie already in this list" });

        const count = await prisma.listMovie.count({ where: { listId: list.id } });
        if (count >= 100) return res.status(400).json({ message: "List can have at most 100 movies" });

        const movie = await prisma.listMovie.create({
            data: {
                movieId: req.body.movieId,
                position: count,
                listId: list.id,
            },
        });

        res.status(201).json(movie);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});


router.delete("/:listId/movies/:movieId", authenticateUser, async (req, res) => {
    try {
        const list = await findOwnedList(req.params.listId, req.user.userId);
        if (!list) return res.status(404).json({ message: "List not found" });

        const movieId = parseInt(req.params.movieId, 10);
        if (isNaN(movieId)) return res.status(400).json({ message: "Invalid movieId" });

        const entry = await prisma.listMovie.findUnique({
            where: { listId_movieId: { listId: list.id, movieId } },
        });
        if (!entry) return res.status(404).json({ message: "Movie not in this list" });

        await prisma.listMovie.delete({ where: { id: entry.id } });

        const remaining = await prisma.listMovie.findMany({
            where: { listId: list.id },
            orderBy: { position: "asc" },
        });
        await prisma.$transaction(
            remaining.map((m, i) => prisma.listMovie.update({ where: { id: m.id }, data: { position: i } }))
        );

        res.json({ message: "Movie removed" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});


router.patch("/:listId/reorder", authenticateUser, validate(listIdParamSchema, "params"), validate(reorderListSchema), async (req, res) => {
    try {
        const list = await findOwnedList(req.params.listId, req.user.userId);
        if (!list) return res.status(404).json({ message: "List not found" });

        const { movieIds } = req.body;

        const existing = await prisma.listMovie.findMany({
            where: { listId: list.id },
            select: { movieId: true, id: true },
        });
        const existingMap = new Map(existing.map((m) => [m.movieId, m.id]));

        for (const mid of movieIds) {
            if (!existingMap.has(mid)) {
                return res.status(400).json({ message: `Movie ${mid} is not in this list` });
            }
        }

        if (movieIds.length !== existing.length) {
            return res.status(400).json({ message: "movieIds must include all movies in the list" });
        }

        await prisma.$transaction(
            movieIds.map((mid, i) =>
                prisma.listMovie.update({ where: { id: existingMap.get(mid) }, data: { position: i } })
            )
        );

        const updated = await prisma.listMovie.findMany({
            where: { listId: list.id },
            orderBy: { position: "asc" },
            select: { movieId: true, position: true },
        });

        res.json(updated);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

export default router;
