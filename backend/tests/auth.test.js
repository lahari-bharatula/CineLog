import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import "dotenv/config";
import app from "../app.js";

const TEST_USER = {
    email: `test_${Date.now()}@example.com`,
    username: `testuser_${Date.now()}`,
    password: "securepass123"
};

let authToken;

describe("Auth Routes", () => {

    describe("POST /api/auth/register", () => {

        it("rejects empty body", async () => {
            const res = await request(app)
                .post("/api/auth/register")
                .send({});
            expect(res.status).toBe(400);
            expect(res.body.message).toBeDefined();
        });

        it("rejects invalid email", async () => {
            const res = await request(app)
                .post("/api/auth/register")
                .send({ email: "not-an-email", username: "valid_user", password: "123456" });
            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/email/i);
        });

        it("rejects short password", async () => {
            const res = await request(app)
                .post("/api/auth/register")
                .send({ email: "a@b.com", username: "valid_user", password: "12" });
            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/password/i);
        });

        it("rejects short username", async () => {
            const res = await request(app)
                .post("/api/auth/register")
                .send({ email: "a@b.com", username: "ab", password: "123456" });
            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/username/i);
        });

        it("rejects invalid username characters", async () => {
            const res = await request(app)
                .post("/api/auth/register")
                .send({ email: "a@b.com", username: "bad user!", password: "123456" });
            expect(res.status).toBe(400);
        });

        it("registers a valid user", async () => {
            const res = await request(app)
                .post("/api/auth/register")
                .send(TEST_USER);
            expect(res.status).toBe(201);
            expect(res.body.user.email).toBe(TEST_USER.email);
            expect(res.body.user.username).toBe(TEST_USER.username);
        });

        it("does NOT return password in register response", async () => {
            const res = await request(app)
                .post("/api/auth/register")
                .send({
                    email: `nopass_${Date.now()}@example.com`,
                    username: `nopass_${Date.now()}`,
                    password: "securepass123"
                });
            expect(res.status).toBe(201);
            expect(res.body.user.password).toBeUndefined();
        });

        it("rejects duplicate email/username", async () => {
            const res = await request(app)
                .post("/api/auth/register")
                .send(TEST_USER);
            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/already exists/i);
        });
    });

    describe("POST /api/auth/login", () => {

        it("rejects empty body", async () => {
            const res = await request(app)
                .post("/api/auth/login")
                .send({});
            expect(res.status).toBe(400);
        });

        it("rejects invalid email format", async () => {
            const res = await request(app)
                .post("/api/auth/login")
                .send({ email: "bad", password: "123456" });
            expect(res.status).toBe(400);
        });

        it("rejects wrong credentials", async () => {
            const res = await request(app)
                .post("/api/auth/login")
                .send({ email: TEST_USER.email, password: "wrongpassword" });
            expect(res.status).toBe(400);
            expect(res.body.message).toMatch(/invalid credentials/i);
        });

        it("logs in with correct credentials", async () => {
            const res = await request(app)
                .post("/api/auth/login")
                .send({ email: TEST_USER.email, password: TEST_USER.password });
            expect(res.status).toBe(200);
            expect(res.body.token).toBeDefined();
            expect(res.body.user.email).toBe(TEST_USER.email);
            expect(res.body.user.password).toBeUndefined();
            authToken = res.body.token;
        });
    });
});
