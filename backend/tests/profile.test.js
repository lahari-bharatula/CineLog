import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../app.js";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();
const UID = `prof_${Date.now()}`;

let token;
let userId;

beforeAll(async () => {
    const hashed = await bcrypt.hash("pass123", 10);
    const user = await prisma.user.create({
        data: { email: `${UID}@test.com`, username: UID, password: hashed },
    });
    userId = user.id;
    const res = await request(app).post("/api/auth/login").send({ email: `${UID}@test.com`, password: "pass123" });
    token = res.body.token;

    await prisma.userMovie.createMany({
        data: [
            { movieId: 100, title: "Movie A", status: "WATCHED", rating: 4, userId: user.id },
            { movieId: 101, title: "Movie B", status: "WATCHED", rating: 3.5, userId: user.id },
            { movieId: 102, title: "Movie C", status: "WATCHED", userId: user.id },
            { movieId: 103, title: "Movie D", status: "WATCHLIST", userId: user.id },
        ],
    });
});

describe("GET /api/users/:username/profile", () => {
    it("returns profile with stats", async () => {
        const res = await request(app).get(`/api/users/${UID}/profile`);
        expect(res.status).toBe(200);
        expect(res.body.username).toBe(UID);
        expect(res.body.stats.totalWatched).toBe(3);
        expect(res.body.stats.totalWatchlist).toBe(1);
        expect(res.body.stats.averageRating).toBe(3.8);
        expect(res.body.stats.totalRatings).toBe(2);
    });

    it("returns rating distribution", async () => {
        const res = await request(app).get(`/api/users/${UID}/profile`);
        expect(res.body.ratingDistribution["4"]).toBe(1);
        expect(res.body.ratingDistribution["3.5"]).toBe(1);
        expect(res.body.ratingDistribution["5"]).toBe(0);
    });

    it("returns recent movies", async () => {
        const res = await request(app).get(`/api/users/${UID}/profile`);
        expect(res.body.recentMovies.length).toBe(3);
        expect(res.body.recentMovies[0]).toHaveProperty("movieId");
        expect(res.body.recentMovies[0]).toHaveProperty("rating");
    });

    it("does not expose email or password", async () => {
        const res = await request(app).get(`/api/users/${UID}/profile`);
        expect(res.body.email).toBeUndefined();
        expect(res.body.password).toBeUndefined();
    });

    it("returns 404 for unknown user", async () => {
        const res = await request(app).get("/api/users/nonexistent_user_xyz/profile");
        expect(res.status).toBe(404);
    });
});

describe("PATCH /api/users/profile", () => {
    it("updates bio for authenticated user", async () => {
        const res = await request(app).patch("/api/users/profile").set("Authorization", `Bearer ${token}`).send({ bio: "Film lover" });
        expect(res.status).toBe(200);
        expect(res.body.bio).toBe("Film lover");
    });

    it("clears bio with null", async () => {
        const res = await request(app).patch("/api/users/profile").set("Authorization", `Bearer ${token}`).send({ bio: null });
        expect(res.status).toBe(200);
        expect(res.body.bio).toBeNull();
    });

    it("rejects bio over 500 chars", async () => {
        const res = await request(app).patch("/api/users/profile").set("Authorization", `Bearer ${token}`).send({ bio: "x".repeat(501) });
        expect(res.status).toBe(400);
    });

    it("requires auth", async () => {
        const res = await request(app).patch("/api/users/profile").send({ bio: "hi" });
        expect(res.status).toBe(401);
    });
});

describe("PUT /api/users/favorites", () => {
    it("sets favorites", async () => {
        const favs = [
            { movieId: 550, title: "Fight Club", poster: "/poster.jpg" },
            { movieId: 680, title: "Pulp Fiction" },
        ];
        const res = await request(app).put("/api/users/favorites").set("Authorization", `Bearer ${token}`).send({ favorites: favs });
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(2);
        expect(res.body[0].movieId).toBe(550);
        expect(res.body[1].movieId).toBe(680);
    });

    it("replaces existing favorites", async () => {
        const res = await request(app).put("/api/users/favorites").set("Authorization", `Bearer ${token}`).send({ favorites: [{ movieId: 999, title: "New Fav" }] });
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(1);
        expect(res.body[0].movieId).toBe(999);
    });

    it("rejects more than 4 favorites", async () => {
        const favs = Array.from({ length: 5 }, (_, i) => ({ movieId: i + 1, title: `Movie ${i}` }));
        const res = await request(app).put("/api/users/favorites").set("Authorization", `Bearer ${token}`).send({ favorites: favs });
        expect(res.status).toBe(400);
    });

    it("clears all favorites with empty array", async () => {
        const res = await request(app).put("/api/users/favorites").set("Authorization", `Bearer ${token}`).send({ favorites: [] });
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(0);
    });

    it("requires auth", async () => {
        const res = await request(app).put("/api/users/favorites").send({ favorites: [] });
        expect(res.status).toBe(401);
    });

    it("favorites appear in profile", async () => {
        await request(app).put("/api/users/favorites").set("Authorization", `Bearer ${token}`).send({
            favorites: [{ movieId: 550, title: "Fight Club", poster: "/fc.jpg" }],
        });
        const res = await request(app).get(`/api/users/${UID}/profile`);
        expect(res.body.favorites).toHaveLength(1);
        expect(res.body.favorites[0].title).toBe("Fight Club");
    });
});
