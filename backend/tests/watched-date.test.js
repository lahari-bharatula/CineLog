import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../app.js";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();
const UID_A = `wdA_${Date.now()}`;
const UID_B = `wdB_${Date.now()}`;

let tokenA, tokenB, userIdA, userIdB;

beforeAll(async () => {
    const hashed = await bcrypt.hash("pass123", 10);
    const userA = await prisma.user.create({ data: { email: `${UID_A}@test.com`, username: UID_A, password: hashed } });
    const userB = await prisma.user.create({ data: { email: `${UID_B}@test.com`, username: UID_B, password: hashed } });
    userIdA = userA.id;
    userIdB = userB.id;

    const resA = await request(app).post("/api/auth/login").send({ email: `${UID_A}@test.com`, password: "pass123" });
    tokenA = resA.body.token;
    const resB = await request(app).post("/api/auth/login").send({ email: `${UID_B}@test.com`, password: "pass123" });
    tokenB = resB.body.token;
});

describe("watchedAt auto-initialization", () => {
    it("sets watchedAt when marking a movie as watched directly", async () => {
        const res = await request(app).post("/api/movies/watched").set("Authorization", `Bearer ${tokenA}`)
            .send({ movieId: 7001, title: "Direct Watch", poster: null });
        expect(res.status).toBe(201);
        expect(res.body.watchedAt).toBeTruthy();
        expect(new Date(res.body.watchedAt).getTime()).toBeCloseTo(Date.now(), -3);
    });

    it("sets watchedAt when transitioning WATCHLIST → WATCHED", async () => {
        await request(app).post("/api/movies/watchlist").set("Authorization", `Bearer ${tokenA}`)
            .send({ movieId: 7002, title: "WL to Watched", poster: null });
        const res = await request(app).post("/api/movies/watched").set("Authorization", `Bearer ${tokenA}`)
            .send({ movieId: 7002, title: "WL to Watched", poster: null });
        expect(res.status).toBe(200);
        expect(res.body.watchedAt).toBeTruthy();
    });
});

describe("PATCH /api/movies/:movieId/watched-date", () => {
    it("updates watchedAt for a watched movie", async () => {
        const res = await request(app).patch("/api/movies/7001/watched-date").set("Authorization", `Bearer ${tokenA}`)
            .send({ watchedAt: "2026-12-20T00:00:00.000Z" });
        expect(res.status).toBe(200);
        expect(new Date(res.body.watchedAt).toISOString()).toBe("2026-12-20T00:00:00.000Z");
    });

    it("rejects invalid date strings", async () => {
        const res = await request(app).patch("/api/movies/7001/watched-date").set("Authorization", `Bearer ${tokenA}`)
            .send({ watchedAt: "not-a-date" });
        expect(res.status).toBe(400);
    });

    it("rejects unreasonable future dates", async () => {
        const res = await request(app).patch("/api/movies/7001/watched-date").set("Authorization", `Bearer ${tokenA}`)
            .send({ watchedAt: "2030-01-01T00:00:00.000Z" });
        expect(res.status).toBe(400);
    });

    it("requires authentication", async () => {
        const res = await request(app).patch("/api/movies/7001/watched-date")
            .send({ watchedAt: "2026-12-20T00:00:00.000Z" });
        expect(res.status).toBe(401);
    });

    it("returns 404 for a movie not in user's library", async () => {
        const res = await request(app).patch("/api/movies/9999/watched-date").set("Authorization", `Bearer ${tokenA}`)
            .send({ watchedAt: "2026-12-20T00:00:00.000Z" });
        expect(res.status).toBe(404);
    });

    it("prevents modifying another user's movie", async () => {
        await request(app).post("/api/movies/watched").set("Authorization", `Bearer ${tokenB}`)
            .send({ movieId: 7010, title: "User B Movie", poster: null });
        const res = await request(app).patch("/api/movies/7010/watched-date").set("Authorization", `Bearer ${tokenA}`)
            .send({ watchedAt: "2026-12-20T00:00:00.000Z" });
        expect(res.status).toBe(404);
    });

    it("rejects date update for WATCHLIST movies", async () => {
        await request(app).post("/api/movies/watchlist").set("Authorization", `Bearer ${tokenA}`)
            .send({ movieId: 7003, title: "WL Only", poster: null });
        const res = await request(app).patch("/api/movies/7003/watched-date").set("Authorization", `Bearer ${tokenA}`)
            .send({ watchedAt: "2026-12-20T00:00:00.000Z" });
        expect(res.status).toBe(400);
    });

    it("persists the updated date", async () => {
        await request(app).patch("/api/movies/7001/watched-date").set("Authorization", `Bearer ${tokenA}`)
            .send({ watchedAt: "2026-06-15T00:00:00.000Z" });
        const movie = await prisma.userMovie.findFirst({ where: { movieId: 7001, userId: userIdA } });
        expect(new Date(movie.watchedAt).toISOString()).toBe("2026-06-15T00:00:00.000Z");
    });
});

describe("watchedAt during status transitions", () => {
    it("preserves watchedAt when moving WATCHED → WATCHLIST", async () => {
        await request(app).patch("/api/movies/7001/watched-date").set("Authorization", `Bearer ${tokenA}`)
            .send({ watchedAt: "2026-05-01T00:00:00.000Z" });
        await request(app).post("/api/movies/watchlist").set("Authorization", `Bearer ${tokenA}`)
            .send({ movieId: 7001, title: "Direct Watch", poster: null });
        const movie = await prisma.userMovie.findFirst({ where: { movieId: 7001, userId: userIdA } });
        expect(movie.status).toBe("WATCHLIST");
        expect(new Date(movie.watchedAt).toISOString()).toBe("2026-05-01T00:00:00.000Z");
    });

    it("sets a new watchedAt when re-watching after returning to WATCHLIST", async () => {
        const before = Date.now();
        const res = await request(app).post("/api/movies/watched").set("Authorization", `Bearer ${tokenA}`)
            .send({ movieId: 7001, title: "Direct Watch", poster: null });
        expect(res.body.status).toBe("WATCHED");
        const watchedAt = new Date(res.body.watchedAt).getTime();
        expect(watchedAt).toBeGreaterThanOrEqual(before - 1000);
    });
});
