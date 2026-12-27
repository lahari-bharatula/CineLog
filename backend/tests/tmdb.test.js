import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const ORIGINAL_TOKEN = process.env.TMDB_ACCESS_TOKEN;

describe("tmdbFetch", () => {
    let tmdbFetch;

    beforeEach(async () => {
        vi.restoreAllMocks();
        process.env.TMDB_ACCESS_TOKEN = "test-token";
        const mod = await import("../lib/tmdb.js");
        tmdbFetch = mod.tmdbFetch;
    });

    afterEach(() => {
        process.env.TMDB_ACCESS_TOKEN = ORIGINAL_TOKEN;
        vi.restoreAllMocks();
    });

    it("throws 503 when TMDB_ACCESS_TOKEN is missing", async () => {
        delete process.env.TMDB_ACCESS_TOKEN;
        try {
            await tmdbFetch("/movie/123");
            expect.unreachable("Should have thrown");
        } catch (err) {
            expect(err.status).toBe(503);
            expect(err.message).toContain("TMDB_ACCESS_TOKEN");
        }
    });

    it("returns JSON on a successful response", async () => {
        const mockData = { id: 123, title: "Test Movie" };
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
            ok: true,
            json: () => Promise.resolve(mockData),
        }));

        const result = await tmdbFetch("/movie/123");
        expect(result).toEqual(mockData);
        expect(fetch).toHaveBeenCalledOnce();
    });

    it("throws 502 on TMDB 401 without retrying", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
            ok: false,
            status: 401,
        }));

        try {
            await tmdbFetch("/movie/123");
            expect.unreachable("Should have thrown");
        } catch (err) {
            expect(err.status).toBe(502);
            expect(err.message).toContain("authentication");
        }
        expect(fetch).toHaveBeenCalledOnce();
    });

    it("throws 404 on TMDB 404 without retrying", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
            ok: false,
            status: 404,
        }));

        try {
            await tmdbFetch("/movie/999999");
            expect.unreachable("Should have thrown");
        } catch (err) {
            expect(err.status).toBe(404);
        }
        expect(fetch).toHaveBeenCalledOnce();
    });

    it("retries on 429 and succeeds", async () => {
        const mockData = { id: 1, title: "Retry Movie" };
        vi.stubGlobal("fetch", vi.fn()
            .mockResolvedValueOnce({ ok: false, status: 429 })
            .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockData) })
        );

        const result = await tmdbFetch("/movie/1");
        expect(result).toEqual(mockData);
        expect(fetch).toHaveBeenCalledTimes(2);
    });

    it("retries on 502 and eventually throws after max retries", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
            ok: false,
            status: 502,
        }));

        try {
            await tmdbFetch("/movie/123");
            expect.unreachable("Should have thrown");
        } catch (err) {
            expect(err.status).toBe(502);
        }
        expect(fetch).toHaveBeenCalledTimes(3);
    });

    it("retries on network error and throws after max retries", async () => {
        vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));

        try {
            await tmdbFetch("/movie/123");
            expect.unreachable("Should have thrown");
        } catch (err) {
            expect(err.status).toBe(502);
            expect(err.message).toContain("Failed to reach TMDB");
        }
        expect(fetch).toHaveBeenCalledTimes(3);
    });

    it("sets correct Authorization header", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
            ok: true,
            json: () => Promise.resolve({}),
        }));

        await tmdbFetch("/movie/1");
        const call = fetch.mock.calls[0];
        expect(call[1].headers.Authorization).toBe("Bearer test-token");
    });
});
