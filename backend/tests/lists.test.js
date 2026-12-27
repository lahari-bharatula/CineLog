import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../app.js";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();
const UID_A = `listA_${Date.now()}`;
const UID_B = `listB_${Date.now()}`;

let tokenA, tokenB;
let listId;

beforeAll(async () => {
    const hashed = await bcrypt.hash("pass123", 10);
    await prisma.user.create({ data: { email: `${UID_A}@test.com`, username: UID_A, password: hashed } });
    await prisma.user.create({ data: { email: `${UID_B}@test.com`, username: UID_B, password: hashed } });

    const resA = await request(app).post("/api/auth/login").send({ email: `${UID_A}@test.com`, password: "pass123" });
    tokenA = resA.body.token;
    const resB = await request(app).post("/api/auth/login").send({ email: `${UID_B}@test.com`, password: "pass123" });
    tokenB = resB.body.token;
});

describe("list CRUD", () => {
    it("requires auth to create", async () => {
        const res = await request(app).post("/api/lists").send({ name: "Test" });
        expect(res.status).toBe(401);
    });

    it("creates a list", async () => {
        const res = await request(app).post("/api/lists").set("Authorization", `Bearer ${tokenA}`)
            .send({ name: "Favorites", description: "My top picks" });
        expect(res.status).toBe(201);
        expect(res.body.name).toBe("Favorites");
        listId = res.body.id;
    });

    it("rejects empty name", async () => {
        const res = await request(app).post("/api/lists").set("Authorization", `Bearer ${tokenA}`)
            .send({ name: "" });
        expect(res.status).toBe(400);
    });

    it("rejects name over 100 chars", async () => {
        const res = await request(app).post("/api/lists").set("Authorization", `Bearer ${tokenA}`)
            .send({ name: "x".repeat(101) });
        expect(res.status).toBe(400);
    });

    it("lists user's lists", async () => {
        const res = await request(app).get("/api/lists").set("Authorization", `Bearer ${tokenA}`);
        expect(res.status).toBe(200);
        expect(res.body.length).toBeGreaterThanOrEqual(1);
        expect(res.body[0]).toHaveProperty("_count");
    });

    it("gets a single list", async () => {
        const res = await request(app).get(`/api/lists/${listId}`).set("Authorization", `Bearer ${tokenA}`);
        expect(res.status).toBe(200);
        expect(res.body.name).toBe("Favorites");
        expect(res.body.movies).toEqual([]);
    });

    it("updates a list", async () => {
        const res = await request(app).patch(`/api/lists/${listId}`).set("Authorization", `Bearer ${tokenA}`)
            .send({ name: "Updated Name" });
        expect(res.status).toBe(200);
        expect(res.body.name).toBe("Updated Name");
    });

    it("user B cannot access user A's list", async () => {
        const res = await request(app).get(`/api/lists/${listId}`).set("Authorization", `Bearer ${tokenB}`);
        expect(res.status).toBe(404);
    });

    it("user B cannot update user A's list", async () => {
        const res = await request(app).patch(`/api/lists/${listId}`).set("Authorization", `Bearer ${tokenB}`)
            .send({ name: "Hacked" });
        expect(res.status).toBe(404);
    });
});

describe("list movies", () => {
    it("adds a movie to a list", async () => {
        const res = await request(app).post(`/api/lists/${listId}/movies`).set("Authorization", `Bearer ${tokenA}`)
            .send({ movieId: 550 });
        expect(res.status).toBe(201);
        expect(res.body.movieId).toBe(550);
        expect(res.body.position).toBe(0);
    });

    it("adds a second movie", async () => {
        const res = await request(app).post(`/api/lists/${listId}/movies`).set("Authorization", `Bearer ${tokenA}`)
            .send({ movieId: 680 });
        expect(res.status).toBe(201);
        expect(res.body.position).toBe(1);
    });

    it("adds a third movie", async () => {
        const res = await request(app).post(`/api/lists/${listId}/movies`).set("Authorization", `Bearer ${tokenA}`)
            .send({ movieId: 155 });
        expect(res.status).toBe(201);
    });

    it("prevents duplicate movies", async () => {
        const res = await request(app).post(`/api/lists/${listId}/movies`).set("Authorization", `Bearer ${tokenA}`)
            .send({ movieId: 550 });
        expect(res.status).toBe(400);
    });

    it("user B cannot add to user A's list", async () => {
        const res = await request(app).post(`/api/lists/${listId}/movies`).set("Authorization", `Bearer ${tokenB}`)
            .send({ movieId: 999 });
        expect(res.status).toBe(404);
    });

    it("validates movieId", async () => {
        const res = await request(app).post(`/api/lists/${listId}/movies`).set("Authorization", `Bearer ${tokenA}`)
            .send({ movieId: -1 });
        expect(res.status).toBe(400);
    });
});

describe("reordering", () => {
    it("reorders movies", async () => {
        const res = await request(app).patch(`/api/lists/${listId}/reorder`).set("Authorization", `Bearer ${tokenA}`)
            .send({ movieIds: [155, 550, 680] });
        expect(res.status).toBe(200);
        expect(res.body[0].movieId).toBe(155);
        expect(res.body[1].movieId).toBe(550);
        expect(res.body[2].movieId).toBe(680);
    });

    it("rejects incomplete movieIds", async () => {
        const res = await request(app).patch(`/api/lists/${listId}/reorder`).set("Authorization", `Bearer ${tokenA}`)
            .send({ movieIds: [550] });
        expect(res.status).toBe(400);
    });

    it("rejects movieIds not in list", async () => {
        const res = await request(app).patch(`/api/lists/${listId}/reorder`).set("Authorization", `Bearer ${tokenA}`)
            .send({ movieIds: [155, 550, 9999] });
        expect(res.status).toBe(400);
    });
});

describe("removing movies", () => {
    it("removes a movie and re-indexes positions", async () => {
        const res = await request(app).delete(`/api/lists/${listId}/movies/550`).set("Authorization", `Bearer ${tokenA}`);
        expect(res.status).toBe(200);

        const listRes = await request(app).get(`/api/lists/${listId}`).set("Authorization", `Bearer ${tokenA}`);
        expect(listRes.body.movies.length).toBe(2);
        expect(listRes.body.movies[0].position).toBe(0);
        expect(listRes.body.movies[1].position).toBe(1);
    });

    it("returns 404 for movie not in list", async () => {
        const res = await request(app).delete(`/api/lists/${listId}/movies/9999`).set("Authorization", `Bearer ${tokenA}`);
        expect(res.status).toBe(404);
    });
});

describe("list deletion", () => {
    it("deletes a list and its movies", async () => {
        const res = await request(app).delete(`/api/lists/${listId}`).set("Authorization", `Bearer ${tokenA}`);
        expect(res.status).toBe(200);

        const movies = await prisma.listMovie.findMany({ where: { listId } });
        expect(movies.length).toBe(0);
    });

    it("user B cannot delete user A's list", async () => {
        const newList = await request(app).post("/api/lists").set("Authorization", `Bearer ${tokenA}`)
            .send({ name: "To Delete" });
        const res = await request(app).delete(`/api/lists/${newList.body.id}`).set("Authorization", `Bearer ${tokenB}`);
        expect(res.status).toBe(404);
    });
});

describe("list limits", () => {
    it("rejects movie over 100 limit", async () => {
        const listRes = await request(app).post("/api/lists").set("Authorization", `Bearer ${tokenA}`)
            .send({ name: "Big List" });
        const lid = listRes.body.id;

        const user = await prisma.user.findUnique({ where: { username: UID_A } });
        const data = Array.from({ length: 100 }, (_, i) => ({
            movieId: 10000 + i,
            position: i,
            listId: lid,
        }));
        await prisma.listMovie.createMany({ data });

        const res = await request(app).post(`/api/lists/${lid}/movies`).set("Authorization", `Bearer ${tokenA}`)
            .send({ movieId: 99999 });
        expect(res.status).toBe(400);
        expect(res.body.message).toContain("100");
    });
});
