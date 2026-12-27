import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../app.js";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();
const UID_A = `diaryA_${Date.now()}`;
const UID_B = `diaryB_${Date.now()}`;

let tokenA, tokenB;

beforeAll(async () => {
    const hashed = await bcrypt.hash("pass123", 10);
    const userA = await prisma.user.create({ data: { email: `${UID_A}@test.com`, username: UID_A, password: hashed } });
    const userB = await prisma.user.create({ data: { email: `${UID_B}@test.com`, username: UID_B, password: hashed } });

    const resA = await request(app).post("/api/auth/login").send({ email: `${UID_A}@test.com`, password: "pass123" });
    tokenA = resA.body.token;
    const resB = await request(app).post("/api/auth/login").send({ email: `${UID_B}@test.com`, password: "pass123" });
    tokenB = resB.body.token;

    await prisma.userMovie.createMany({
        data: [
            { movieId: 8001, title: "Jan Movie", status: "WATCHED", rating: 4, watchedAt: new Date("2026-01-15T12:00:00Z"), userId: userA.id },
            { movieId: 8002, title: "Mar Movie", status: "WATCHED", rating: 3.5, watchedAt: new Date("2026-03-10T12:00:00Z"), userId: userA.id },
            { movieId: 8003, title: "Jun Movie", status: "WATCHED", watchedAt: new Date("2026-06-20T12:00:00Z"), userId: userA.id },
            { movieId: 8004, title: "Dec Movie", status: "WATCHED", rating: 5, watchedAt: new Date("2026-12-01T12:00:00Z"), userId: userA.id },
            { movieId: 8005, title: "No Date Watched", status: "WATCHED", userId: userA.id },
            { movieId: 8006, title: "WL Movie", status: "WATCHLIST", userId: userA.id },
            { movieId: 8010, title: "User B Movie", status: "WATCHED", watchedAt: new Date("2026-05-01T12:00:00Z"), userId: userB.id },
        ],
    });
});

describe("GET /api/movies/diary", () => {
    it("returns diary entries sorted by watchedAt descending", async () => {
        const res = await request(app).get("/api/movies/diary").set("Authorization", `Bearer ${tokenA}`);
        expect(res.status).toBe(200);
        expect(res.body.entries.length).toBe(4);
        expect(res.body.entries[0].title).toBe("Dec Movie");
        expect(res.body.entries[3].title).toBe("Jan Movie");
    });

    it("returns pagination metadata", async () => {
        const res = await request(app).get("/api/movies/diary?limit=2").set("Authorization", `Bearer ${tokenA}`);
        expect(res.body.pagination.page).toBe(1);
        expect(res.body.pagination.limit).toBe(2);
        expect(res.body.pagination.total).toBe(4);
        expect(res.body.pagination.totalPages).toBe(2);
        expect(res.body.entries.length).toBe(2);
    });

    it("paginates correctly", async () => {
        const res = await request(app).get("/api/movies/diary?limit=2&page=2").set("Authorization", `Bearer ${tokenA}`);
        expect(res.body.entries.length).toBe(2);
        expect(res.body.entries[0].title).toBe("Mar Movie");
    });

    it("filters by year", async () => {
        const res = await request(app).get("/api/movies/diary?year=2026").set("Authorization", `Bearer ${tokenA}`);
        expect(res.body.entries.length).toBe(4);
    });

    it("filters by year and month", async () => {
        const res = await request(app).get("/api/movies/diary?year=2026&month=3").set("Authorization", `Bearer ${tokenA}`);
        expect(res.body.entries.length).toBe(1);
        expect(res.body.entries[0].title).toBe("Mar Movie");
    });

    it("returns empty for month with no entries", async () => {
        const res = await request(app).get("/api/movies/diary?year=2026&month=2").set("Authorization", `Bearer ${tokenA}`);
        expect(res.body.entries.length).toBe(0);
    });

    it("rejects month without year", async () => {
        const res = await request(app).get("/api/movies/diary?month=3").set("Authorization", `Bearer ${tokenA}`);
        expect(res.status).toBe(400);
    });

    it("rejects invalid year", async () => {
        const res = await request(app).get("/api/movies/diary?year=abc").set("Authorization", `Bearer ${tokenA}`);
        expect(res.status).toBe(400);
    });

    it("rejects invalid month", async () => {
        const res = await request(app).get("/api/movies/diary?year=2026&month=13").set("Authorization", `Bearer ${tokenA}`);
        expect(res.status).toBe(400);
    });

    it("requires authentication", async () => {
        const res = await request(app).get("/api/movies/diary");
        expect(res.status).toBe(401);
    });

    it("excludes WATCHLIST movies", async () => {
        const res = await request(app).get("/api/movies/diary").set("Authorization", `Bearer ${tokenA}`);
        const titles = res.body.entries.map((e) => e.title);
        expect(titles).not.toContain("WL Movie");
    });

    it("excludes movies without watchedAt", async () => {
        const res = await request(app).get("/api/movies/diary").set("Authorization", `Bearer ${tokenA}`);
        const titles = res.body.entries.map((e) => e.title);
        expect(titles).not.toContain("No Date Watched");
    });

    it("isolates users — user A cannot see user B entries", async () => {
        const res = await request(app).get("/api/movies/diary").set("Authorization", `Bearer ${tokenA}`);
        const titles = res.body.entries.map((e) => e.title);
        expect(titles).not.toContain("User B Movie");
    });
});
