import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import "dotenv/config";
import app from "../app.js";

let tokenA;
let tokenB;
const MOVIE = {
    movieId: 888001,
    title: "Rating Test Movie",
    poster: "/rating-test.jpg"
};
const WATCHLIST_MOVIE = {
    movieId: 888002,
    title: "Watchlist Only Movie",
    poster: "/wl.jpg"
};

beforeAll(async () => {
    const emailA = `ratingA_${Date.now()}@example.com`;
    const emailB = `ratingB_${Date.now()}@example.com`;

    await request(app).post("/api/auth/register").send({
        email: emailA, username: `ratA_${Date.now()}`, password: "testpass123"
    });
    const loginA = await request(app).post("/api/auth/login").send({
        email: emailA, password: "testpass123"
    });
    tokenA = loginA.body.token;

    await request(app).post("/api/auth/register").send({
        email: emailB, username: `ratB_${Date.now()}`, password: "testpass123"
    });
    const loginB = await request(app).post("/api/auth/login").send({
        email: emailB, password: "testpass123"
    });
    tokenB = loginB.body.token;

    await request(app)
        .post("/api/movies/watched")
        .set("Authorization", `Bearer ${tokenA}`)
        .send(MOVIE);

    await request(app)
        .post("/api/movies/watchlist")
        .set("Authorization", `Bearer ${tokenA}`)
        .send(WATCHLIST_MOVIE);
});

describe("Rating Routes", () => {

    it("rejects unauthenticated rating", async () => {
        const res = await request(app)
            .patch(`/api/movies/${MOVIE.movieId}/rating`)
            .send({ rating: 4 });
        expect(res.status).toBe(401);
    });

    it("rejects rating below 0.5", async () => {
        const res = await request(app)
            .patch(`/api/movies/${MOVIE.movieId}/rating`)
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ rating: 0.2 });
        expect(res.status).toBe(400);
    });

    it("rejects rating above 5.0", async () => {
        const res = await request(app)
            .patch(`/api/movies/${MOVIE.movieId}/rating`)
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ rating: 5.5 });
        expect(res.status).toBe(400);
    });

    it("rejects invalid increment (3.7)", async () => {
        const res = await request(app)
            .patch(`/api/movies/${MOVIE.movieId}/rating`)
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ rating: 3.7 });
        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/increment/i);
    });

    it("rejects rating a movie not in library", async () => {
        const res = await request(app)
            .patch("/api/movies/777777/rating")
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ rating: 4 });
        expect(res.status).toBe(404);
        expect(res.body.message).toMatch(/not found/i);
    });

    it("rejects rating a WATCHLIST movie", async () => {
        const res = await request(app)
            .patch(`/api/movies/${WATCHLIST_MOVIE.movieId}/rating`)
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ rating: 3 });
        expect(res.status).toBe(400);
        expect(res.body.message).toMatch(/watched/i);
    });

    it("creates a rating successfully", async () => {
        const res = await request(app)
            .patch(`/api/movies/${MOVIE.movieId}/rating`)
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ rating: 4.5 });
        expect(res.status).toBe(200);
        expect(res.body.rating).toBe(4.5);
        expect(res.body.movieId).toBe(MOVIE.movieId);
    });

    it("updates an existing rating", async () => {
        const res = await request(app)
            .patch(`/api/movies/${MOVIE.movieId}/rating`)
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ rating: 3 });
        expect(res.status).toBe(200);
        expect(res.body.rating).toBe(3);
    });

    it("removes a rating with null", async () => {
        const res = await request(app)
            .patch(`/api/movies/${MOVIE.movieId}/rating`)
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ rating: null });
        expect(res.status).toBe(200);
        expect(res.body.rating).toBeNull();
    });

    it("user B cannot rate user A's movie", async () => {
        const res = await request(app)
            .patch(`/api/movies/${MOVIE.movieId}/rating`)
            .set("Authorization", `Bearer ${tokenB}`)
            .send({ rating: 2 });
        expect(res.status).toBe(404);
        expect(res.body.message).toMatch(/not found/i);
    });

    it("rating persists in watched list", async () => {
        await request(app)
            .patch(`/api/movies/${MOVIE.movieId}/rating`)
            .set("Authorization", `Bearer ${tokenA}`)
            .send({ rating: 5 });

        const res = await request(app)
            .get("/api/movies/watched")
            .set("Authorization", `Bearer ${tokenA}`);
        const movie = res.body.find(m => m.movieId === MOVIE.movieId);
        expect(movie.rating).toBe(5);
    });
});
