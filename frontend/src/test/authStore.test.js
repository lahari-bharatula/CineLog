import { describe, it, expect, beforeEach, vi } from "vitest";

const mockStorage = {};
vi.stubGlobal("localStorage", {
    getItem: vi.fn((key) => mockStorage[key] ?? null),
    setItem: vi.fn((key, value) => { mockStorage[key] = value; }),
    removeItem: vi.fn((key) => { delete mockStorage[key]; }),
});

describe("authStore", () => {
    let useAuthStore;

    beforeEach(async () => {
        vi.resetModules();
        for (const key of Object.keys(mockStorage)) delete mockStorage[key];
        const mod = await import("../store/authStore.js");
        useAuthStore = mod.default;
    });

    it("starts with null user and token", () => {
        const state = useAuthStore.getState();
        expect(state.user).toBeNull();
        expect(state.token).toBeNull();
    });

    it("login sets user, token, and localStorage", () => {
        const user = { id: "1", username: "test" };
        useAuthStore.getState().login(user, "jwt-token");

        const state = useAuthStore.getState();
        expect(state.user).toEqual(user);
        expect(state.token).toBe("jwt-token");
        expect(localStorage.setItem).toHaveBeenCalledWith("user", JSON.stringify(user));
        expect(localStorage.setItem).toHaveBeenCalledWith("token", "jwt-token");
    });

    it("logout clears user, token, and localStorage", () => {
        useAuthStore.getState().login({ id: "1" }, "token");
        useAuthStore.getState().logout();

        const state = useAuthStore.getState();
        expect(state.user).toBeNull();
        expect(state.token).toBeNull();
        expect(localStorage.removeItem).toHaveBeenCalledWith("token");
        expect(localStorage.removeItem).toHaveBeenCalledWith("user");
    });
});
