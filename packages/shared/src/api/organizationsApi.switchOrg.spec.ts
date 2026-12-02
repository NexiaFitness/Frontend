/**
 * organizationsApi.switchOrg.spec.ts — A2: tras el cambio, la lista de clientes se vuelve a pedir.
 * shared no depende de MSW. baseApi guarda fetch al cargarse, así que el doble se instala antes.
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

import { initStorage, type IStorage } from "../storage/IStorage";
import type { User } from "../types/auth";
import { baseApi } from "./baseApi";
import { clientsApi } from "./clientsApi";
import { organizationsApi } from "./organizationsApi";
import authReducer, { loginSuccess } from "../store/authSlice";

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

function authorization(input: RequestInfo | URL, init?: RequestInit): string | null {
    if (typeof Request !== "undefined" && input instanceof Request) {
        return input.headers.get("Authorization");
    }
    const headers = init?.headers;
    if (!headers) return null;
    if (headers instanceof Headers) return headers.get("Authorization");
    if (Array.isArray(headers)) {
        const found = headers.find(([name]) => name.toLowerCase() === "authorization");
        return found ? found[1] : null;
    }
    const record = headers as Record<string, string>;
    return record.Authorization ?? record.authorization ?? null;
}

describe("switchOrganization cache", () => {
    const clientCalls: Array<{ url: string; authorization: string | null }> = [];

    beforeEach(() => {
        clientCalls.length = 0;
        const data = new Map<string, string>();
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
            if (url.includes("/clients/search")) {
                clientCalls.push({ url, authorization: authorization(input, init) });
                return new Response(
                    JSON.stringify({
                        items: [{ id: 10 }],
                        total: 1,
                        page: 1,
                        page_size: 10,
                        total_pages: 1,
                    }),
                    { status: 200, headers: { "Content-Type": "application/json" } }
                );
            }
            if (url.includes("/auth/switch-org/")) {
                return new Response(
                    JSON.stringify({
                        access_token: "access-org-2",
                        token_type: "bearer",
                        active_org_id: 2,
                        org_role: "org_owner",
                        refresh_token: "refresh-org-2",
                    }),
                    { status: 200, headers: { "Content-Type": "application/json" } }
                );
            }
            return new Response("not found", { status: 404 });
        };
    });

    it("A2: tras el switch, la lista de clientes se pide otra vez con el token nuevo", async () => {
        const store = configureStore({
            reducer: {
                auth: authReducer,
                [baseApi.reducerPath]: baseApi.reducer,
            },
            middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
        });
        store.dispatch(
            loginSuccess({
                user,
                token: tokenWithOrg(1, "trainer"),
                refreshToken: "refresh-1",
            })
        );
        const firstToken = store.getState().auth.token;

        const subscription = store.dispatch(clientsApi.endpoints.getClients.initiate({ page: 1 }));
        await subscription;
        expect(clientCalls).toHaveLength(1);

        await store
            .dispatch(
                organizationsApi.endpoints.switchOrganization.initiate({
                    orgId: 2,
                    refresh_token: "refresh-1",
                })
            )
            .unwrap();

        await vi.waitFor(() => {
            expect(clientCalls.length).toBeGreaterThan(1);
        });

        expect(store.getState().auth.token).toBe("access-org-2");
        expect(store.getState().auth.token).not.toBe(firstToken);
        expect(store.getState().auth.activeOrgId).toBe(2);
        expect(clientCalls[1]?.authorization).toBe("Bearer access-org-2");
        expect(store.getState().auth.error).toBeNull();
        subscription.unsubscribe();
    });
});
