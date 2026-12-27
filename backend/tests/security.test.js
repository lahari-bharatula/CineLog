import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import "dotenv/config";
import app from "../app.js";

const TEST_USER = {
    email: `sec_${Date.now()}@example.com`,
    username: `secuser_${Date.now()}`,
    password: "securepass123"
};

let authToken;

beforeAll(async () => {
    await request(app).post("/api/auth/register").send(TEST_USER);
    const res = await request(app).post("/api/auth/login").send({
        email: TEST_USER.email,
        password: TEST_USER.password,
    });
    authToken = res.body.token;
});

describe("Security", () => {
    describe("Authentication middleware", () => {
        it("rejects requests without a token", async () => {
            const res = await request(app).get("/api/movies/watchlist");
            expect(res.status).toBe(401);
            expect(res.body.message).toBe("No token provided");
        });

        it("rejects requests with an invalid token", async () => {
            const res = await request(app)
                .get("/api/movies/watchlist")
                .set("Authorization", "Bearer invalidtoken123");
            expect(res.status).toBe(401);
            expect(res.body.message).toBe("Invalid token");
        });

        it("rejects requests with a malformed Authorization header", async () => {
            const res = await request(app)
                .get("/api/movies/watchlist")
                .set("Authorization", "NotBearer token");
            expect(res.status).toBe(401);
        });

        it("accepts a valid token", async () => {
            const res = await request(app)
                .get("/api/movies/watchlist")
                .set("Authorization", `Bearer ${authToken}`);
            expect(res.status).toBe(200);
        });
    });

    describe("Response security", () => {
        it("register response does not include password", async () => {
            const unique = Date.now();
            const res = await request(app).post("/api/auth/register").send({
                email: `passcheck_${unique}@example.com`,
                username: `passcheck_${unique}`,
                password: "password123",
            });
            expect(res.status).toBe(201);
            expect(res.body.user.password).toBeUndefined();
            expect(JSON.stringify(res.body)).not.toContain("$2b$");
        });

        it("login response does not include password hash", async () => {
            const res = await request(app).post("/api/auth/login").send({
                email: TEST_USER.email,
                password: TEST_USER.password,
            });
            expect(res.body.user.password).toBeUndefined();
            expect(JSON.stringify(res.body)).not.toContain("$2b$");
        });

        it("profile response does not include password or email", async () => {
            const res = await request(app).get(`/api/users/${TEST_USER.username}/profile`);
            expect(res.status).toBe(200);
            expect(res.body.password).toBeUndefined();
            expect(res.body.email).toBeUndefined();
        });
    });

    describe("Health check", () => {
        it("returns ok", async () => {
            const res = await request(app).get("/api/health");
            expect(res.status).toBe(200);
            expect(res.body.status).toBe("ok");
        });
    });

    describe("Security headers", () => {
        it("includes helmet headers", async () => {
            const res = await request(app).get("/api/health");
            expect(res.headers["x-content-type-options"]).toBe("nosniff");
            expect(res.headers["x-frame-options"]).toBeDefined();
        });
    });

    describe("Input validation edge cases", () => {
        it("rejects oversized JSON body", async () => {
            const bigBody = { data: "x".repeat(2 * 1024 * 1024) };
            const res = await request(app)
                .post("/api/auth/register")
                .send(bigBody);
            expect(res.status).toBe(413);
        });

        it("rejects XSS in username", async () => {
            const res = await request(app).post("/api/auth/register").send({
                email: "xss@test.com",
                username: '<script>alert("xss")</script>',
                password: "password123",
            });
            expect(res.status).toBe(400);
        });

        it("rejects SQL injection in login email", async () => {
            const res = await request(app).post("/api/auth/login").send({
                email: "' OR 1=1 --",
                password: "password123",
            });
            expect(res.status).toBe(400);
        });
    });

    describe("Authorization boundaries", () => {
        it("cannot rate a movie that belongs to another user", async () => {
            const otherUser = {
                email: `other_${Date.now()}@example.com`,
                username: `other_${Date.now()}`,
                password: "password123",
            };
            await request(app).post("/api/auth/register").send(otherUser);
            const loginRes = await request(app).post("/api/auth/login").send({
                email: otherUser.email,
                password: otherUser.password,
            });
            const otherToken = loginRes.body.token;

            const movieId = 999888;
            await request(app)
                .post("/api/movies/watched")
                .set("Authorization", `Bearer ${authToken}`)
                .send({ movieId, title: "Auth Test Movie", poster: null });

            const res = await request(app)
                .patch(`/api/movies/${movieId}/rating`)
                .set("Authorization", `Bearer ${otherToken}`)
                .send({ rating: 4 });
            expect(res.status).toBe(404);
        });

        it("cannot delete another user's list", async () => {
            const createRes = await request(app)
                .post("/api/lists")
                .set("Authorization", `Bearer ${authToken}`)
                .send({ name: "Auth Boundary Test List" });
            const listId = createRes.body.id;

            const otherUser = {
                email: `other2_${Date.now()}@example.com`,
                username: `other2_${Date.now()}`,
                password: "password123",
            };
            await request(app).post("/api/auth/register").send(otherUser);
            const loginRes = await request(app).post("/api/auth/login").send({
                email: otherUser.email,
                password: otherUser.password,
            });

            const res = await request(app)
                .delete(`/api/lists/${listId}`)
                .set("Authorization", `Bearer ${loginRes.body.token}`);
            expect(res.status).toBe(404);
        });
    });
});
