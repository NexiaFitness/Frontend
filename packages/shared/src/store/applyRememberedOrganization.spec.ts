/**
 * applyRememberedOrganization.spec.ts — A4 y A5 sobre un login nuevo.
 * baseApi guarda fetch al cargarse: el doble se instala antes del import.
 */
import { configureStore } from "@reduxjs/toolkit";
import { beforeEach, describe, expect, it, vi } from "vitest";

const fetchBridge = vi.hoisted(() => {
    const bridge: { handler: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response> } = {
        handler: async () => new Response("not found", { status: 404 }),
    };
    globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) =>
        bridge.handler(input, init)) as typeof fetch;
    return bridge;
});

import { baseApi } from "../api/baseApi";
import { AUTH_CONFIG } from "../config/constants";
import { initStorage, type IStorage } from "../storage/IStorage";
import type { User } from "../types/auth";
import authReducer, { loginSuccess } from "./authSlice";
import { applyRememberedOrganization } from "./applyRememberedOrganization";

const user: User = {
    id: 1,
    email: "demo@test.com",
    nombre: "Ada",
    apellidos: "Lovelace",
    role: "trainer",
    is_active: true,
    is_verified: true,
    created_at: "2026-01-01T00:00:00Z",
};

function tokenWithOrg(activeOrgId: number, orgRole: string): string {
    const json = JSON.stringify({ active_org_id: activeOrgId, org_role: orgRole });
    const payload = btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
    return `e30.${payload}.sig`;
}

function requestUrl(input: RequestInfo | URL): string {
    if (typeof input === "string") return input;
    if (input instanceof URL) return input.toString();
    return input.url;
}

function jsonResponse(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
    });
}

describe("applyRememberedOrganization", () => {
    let data: Map<string, string>;
    let calls: string[];

    beforeEach(() => {
        data = new Map();
        calls = [];
        const storage: IStorage = {
            async getItem(key) {
                return data.has(key) ? (data.get(key) as string) : null;
            },
            async setItem(key, value) {
                data.set(key, value);
            },
            async removeItem(key) {
                data.delete(key);
            },
        };
        initStorage(storage);
        fetchBridge.handler = async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = requestUrl(input);
            const method = init?.method ?? "GET";
            calls.push(`${method} ${url}`);
            if (url.includes("/organizations/me")) {
                return jsonResponse([{ id: 1 }, { id: 4 }]);
            }
            if (url.includes("/auth/switch-org/")) {
                return jsonResponse({
                    access_token: "access-4",
                    token_type: "bearer",
                    active_org_id: 4,
                    org_role: "org_owner",
                    refresh_token: "refresh-4",
                });
            }
            return jsonResponse({ detail: "no" }, 404);
        };
    });

    function store() {
        return configureStore({
            reducer: {
                auth: authReducer,
                [baseApi.reducerPath]: baseApi.reducer,
            },
            middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
        });
    }

    it("A4: sin org recordada no llama a la red y la sesión no cambia", async () => {
        const app = store();
        const token = tokenWithOrg(1, "trainer");
        app.dispatch(loginSuccess({ user, token, refreshToken: "refresh-1" }));

        const result = await app.dispatch(applyRememberedOrganization()).unwrap();

        expect(result).toEqual({ outcome: "skip" });
        expect(calls).toEqual([]);
        expect(app.getState().auth.activeOrgId).toBe(1);
        expect(app.getState().auth.token).toBe(token);
        expect(app.getState().auth.error).toBeNull();
    });

    it("A4: con una sola org no llama a switch-org", async () => {
        data.set(AUTH_CONFIG.LAST_ORG_KEY, "1");
        fetchBridge.handler = async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = requestUrl(input);
            calls.push(`${init?.method ?? "GET"} ${url}`);
            if (url.includes("/organizations/me")) return jsonResponse([{ id: 1 }]);
            if (url.includes("/auth/switch-org/")) {
                return jsonResponse({ detail: "no deberia" }, 500);
            }
            return jsonResponse({}, 404);
        };
        const app = store();
        const token = tokenWithOrg(1, "trainer");
        app.dispatch(loginSuccess({ user, token, refreshToken: "refresh-1" }));

        const result = await app.dispatch(applyRememberedOrganization()).unwrap();

        expect(result).toEqual({ outcome: "stay" });
        expect(calls.some((call) => call.includes("/auth/switch-org/"))).toBe(false);
        expect(app.getState().auth.token).toBe(token);
        expect(app.getState().auth.activeOrgId).toBe(1);
        expect(app.getState().auth.error).toBeNull();
    });

    it("A5: membresía revocada entra en la org del servidor, sin error", async () => {
        data.set(AUTH_CONFIG.LAST_ORG_KEY, "99");
        const app = store();
        app.dispatch(
            loginSuccess({
                user,
                token: tokenWithOrg(1, "trainer"),
                refreshToken: "refresh-1",
            })
        );

        const result = await app.dispatch(applyRememberedOrganization()).unwrap();

        expect(result).toEqual({ outcome: "stay" });
        expect(calls.some((call) => call.includes("/auth/switch-org/"))).toBe(false);
        expect(app.getState().auth.activeOrgId).toBe(1);
        expect(app.getState().auth.orgRole).toBe("trainer");
        expect(app.getState().auth.error).toBeNull();
        expect(data.has(AUTH_CONFIG.LAST_ORG_KEY)).toBe(false);
    });

    it("si la membresía sigue activa, sustituye access y refresh", async () => {
        data.set(AUTH_CONFIG.LAST_ORG_KEY, "4");
        const app = store();
        app.dispatch(
            loginSuccess({
                user,
                token: tokenWithOrg(1, "trainer"),
                refreshToken: "refresh-1",
            })
        );

        const result = await app.dispatch(applyRememberedOrganization()).unwrap();

        expect(result).toEqual({ outcome: "switched" });
        expect(app.getState().auth.activeOrgId).toBe(4);
        expect(app.getState().auth.orgRole).toBe("org_owner");
        expect(app.getState().auth.token).toBe("access-4");
        expect(data.get(AUTH_CONFIG.REFRESH_KEY)).toBe("refresh-4");
        expect(data.get(AUTH_CONFIG.LAST_ORG_KEY)).toBe("4");
        expect(app.getState().auth.error).toBeNull();
    });
});
