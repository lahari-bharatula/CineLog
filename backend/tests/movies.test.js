import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import "dotenv/config";
import app from "../app.js";

let authToken;
const TEST_MOVIE = {
    movieId: 999999,
    title: "Test Movie",
    poster: "/test.jpg"
};

beforeAll(async () => {
    const email = `movie_test_${Date.now()}@example.com`;
    const username = `movietest_${Date.now()}`;

    await request(app)
        .post("/api/auth/register")
        .send({ email, username, password: "testpass123" });

    const loginRes = await request(app)
        .post("/api/auth/login")
        .send({ email, password: "testpass123" });

    authToken = loginRes.body.token;
});

describe("Movie Routes", () => {

    describe("Authentication", () => {

        it("rejects unauthenticated request to watchlist", async () => {
            const res = await request(app).get("/api/movies/watchlist");
            expect(res.status).toBe(401);
        });

        it("rejects unauthenticated request to watched", async () => {
            const res = await request(app).get("/api/movies/watched");
            expect(res.status).toBe(401);
        });

        it("rejects invalid token", async () => {
            const res = await request(app)
                .get("/api/movies/watchlist")
                .set("Authorization", "Bearer invalid-token");
            expect(res.status).toBe(401);
        });
    });

    describe("Input Validation", () => {

        it("rejects missing movieId", async () => {
            const res = await request(app)
                .post("/api/movies/watchlist")
                .set("Authorization", `Bearer ${authToken}`)
                .send({ title: "Test" });
            expect(res.status).toBe(400);
        });

        it("rejects non-integer movieId", async () => {
            const res = await request(app)
                .post("/api/movies/watchlist")
                .set("Authorization", `Bearer ${authToken}`)
                .send({ movieId: "abc", title: "Test" });
            expect(res.status).toBe(400);
        });

        it("rejects missing title", async () => {
            const res = await request(app)
                .post("/api/movies/watchlist")
                .set("Authorization", `Bearer ${authToken}`)
                .send({ movieId: 123 });
            expect(res.status).toBe(400);
        });

        it("rejects non-numeric movieId in delete param", async () => {
            const res = await request(app)
                .delete("/api/movies/abc")
                .set("Authorization", `Bearer ${authToken}`);
            expect(res.status).toBe(400);
        });
    });

    describe("CRUD Operations", () => {

        it("adds movie to watchlist", async () => {
            const res = await request(app)
                .post("/api/movies/watchlist")
                .set("Authorization", `Bearer ${authToken}`)
                .send(TEST_MOVIE);
            expect([200, 201]).toContain(res.status);
            expect(res.body.movieId).toBe(TEST_MOVIE.movieId);
            expect(res.body.status).toBe("WATCHLIST");
        });

        it("returns movie in watchlist", async () => {
            const res = await request(app)
                .get("/api/movies/watchlist")
                .set("Authorization", `Bearer ${authToken}`);
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
            const found = res.body.find(m => m.movieId === TEST_MOVIE.movieId);
            expect(found).toBeDefined();
            expect(found.status).toBe("WATCHLIST");
        });

        it("moves movie from watchlist to watched", async () => {
            const res = await request(app)
                .post("/api/movies/watched")
                .set("Authorization", `Bearer ${authToken}`)
                .send(TEST_MOVIE);
            expect(res.status).toBe(200);
            expect(res.body.status).toBe("WATCHED");
        });

        it("returns movie in watched list", async () => {
            const res = await request(app)
                .get("/api/movies/watched")
                .set("Authorization", `Bearer ${authToken}`);
            expect(res.status).toBe(200);
            const found = res.body.find(m => m.movieId === TEST_MOVIE.movieId);
            expect(found).toBeDefined();
            expect(found.status).toBe("WATCHED");
        });

        it("movie is no longer in watchlist", async () => {
            const res = await request(app)
                .get("/api/movies/watchlist")
                .set("Authorization", `Bearer ${authToken}`);
            const found = res.body.find(m => m.movieId === TEST_MOVIE.movieId);
            expect(found).toBeUndefined();
        });

        it("deletes movie", async () => {
            const res = await request(app)
                .delete(`/api/movies/${TEST_MOVIE.movieId}`)
                .set("Authorization", `Bearer ${authToken}`);
            expect(res.status).toBe(200);
            expect(res.body.message).toMatch(/removed/i);
        });

        it("movie no longer in watched after delete", async () => {
            const res = await request(app)
                .get("/api/movies/watched")
                .set("Authorization", `Bearer ${authToken}`);
            const found = res.body.find(m => m.movieId === TEST_MOVIE.movieId);
            expect(found).toBeUndefined();
        });
    });
});
