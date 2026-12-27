import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../app.js";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();
const UID_A = `revA_${Date.now()}`;
const UID_B = `revB_${Date.now()}`;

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

    await prisma.userMovie.createMany({
        data: [
            { movieId: 9001, title: "Reviewed Movie", status: "WATCHED", rating: 4, watchedAt: new Date(), userId: userA.id },
            { movieId: 9002, title: "WL Movie", status: "WATCHLIST", userId: userA.id },
            { movieId: 9003, title: "B's Movie", status: "WATCHED", watchedAt: new Date(), userId: userB.id },
        ],
    });
});

describe("PUT /api/movies/:movieId/review", () => {
    it("requires authentication", async () => {
        const res = await request(app).put("/api/movies/9001/review").send({ review: "Great film" });
        expect(res.status).toBe(401);
    });

    it("creates a review for a watched movie", async () => {
        const res = await request(app).put("/api/movies/9001/review").set("Authorization", `Bearer ${tokenA}`)
            .send({ review: "Absolutely loved this film." });
        expect(res.status).toBe(200);
        expect(res.body.review).toBe("Absolutely loved this film.");
    });

    it("updates an existing review", async () => {
        const res = await request(app).put("/api/movies/9001/review").set("Authorization", `Bearer ${tokenA}`)
            .send({ review: "Updated: still a masterpiece." });
        expect(res.status).toBe(200);
        expect(res.body.review).toBe("Updated: still a masterpiece.");
    });

    it("rejects empty review", async () => {
        const res = await request(app).put("/api/movies/9001/review").set("Authorization", `Bearer ${tokenA}`)
            .send({ review: "" });
        expect(res.status).toBe(400);
    });

    it("rejects whitespace-only review", async () => {
        const res = await request(app).put("/api/movies/9001/review").set("Authorization", `Bearer ${tokenA}`)
            .send({ review: "   \n  " });
        expect(res.status).toBe(400);
    });

    it("rejects review over 2000 characters", async () => {
        const res = await request(app).put("/api/movies/9001/review").set("Authorization", `Bearer ${tokenA}`)
            .send({ review: "x".repeat(2001) });
        expect(res.status).toBe(400);
    });

    it("rejects review for WATCHLIST movie", async () => {
        const res = await request(app).put("/api/movies/9002/review").set("Authorization", `Bearer ${tokenA}`)
            .send({ review: "Nope" });
        expect(res.status).toBe(400);
    });

    it("rejects review for untracked movie", async () => {
        const res = await request(app).put("/api/movies/99999/review").set("Authorization", `Bearer ${tokenA}`)
            .send({ review: "Nope" });
        expect(res.status).toBe(404);
    });

    it("prevents user A from reviewing user B's movie", async () => {
        const res = await request(app).put("/api/movies/9003/review").set("Authorization", `Bearer ${tokenA}`)
            .send({ review: "Sneaky" });
        expect(res.status).toBe(404);
    });

    it("preserves rating and watchedAt when saving review", async () => {
        const before = await prisma.userMovie.findFirst({ where: { movieId: 9001, userId: userIdA } });
        await request(app).put("/api/movies/9001/review").set("Authorization", `Bearer ${tokenA}`)
            .send({ review: "Preserves fields test" });
        const after = await prisma.userMovie.findFirst({ where: { movieId: 9001, userId: userIdA } });
        expect(after.rating).toBe(before.rating);
        expect(after.watchedAt.toISOString()).toBe(before.watchedAt.toISOString());
    });
});

describe("DELETE /api/movies/:movieId/review", () => {
    it("deletes an existing review", async () => {
        const res = await request(app).delete("/api/movies/9001/review").set("Authorization", `Bearer ${tokenA}`);
        expect(res.status).toBe(200);
        expect(res.body.review).toBeNull();
    });

    it("requires authentication", async () => {
        const res = await request(app).delete("/api/movies/9001/review");
        expect(res.status).toBe(401);
    });
});

describe("diary includes review", () => {
    it("returns review field in diary entries", async () => {
        await request(app).put("/api/movies/9001/review").set("Authorization", `Bearer ${tokenA}`)
            .send({ review: "Diary review content" });
        const res = await request(app).get("/api/movies/diary").set("Authorization", `Bearer ${tokenA}`);
        const entry = res.body.entries.find((e) => e.movieId === 9001);
        expect(entry).toBeDefined();
        expect(entry.review).toBe("Diary review content");
    });
});
