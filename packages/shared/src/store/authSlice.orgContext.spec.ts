/**
 * authSlice.orgContext.spec.ts — A1 y A3. El logout borra el atajo; la sesión caducada no.
 */
import { configureStore } from "@reduxjs/toolkit";
import { beforeEach, describe, expect, it } from "vitest";
import { AUTH_CONFIG } from "../config/constants";
import { initStorage, type IStorage } from "../storage/IStorage";
import type { User } from "../types/auth";
import { SESSION_ORG_SYNCED } from "../auth/orgSession";
import authReducer, { hydrateAuth, loginSuccess, logout, orgSwitched, sessionExpired } from "./authSlice";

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

function memoryStorage(): Map<string, string> {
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
    return data;
}

describe("authSlice org context", () => {
    let data: Map<string, string>;

    beforeEach(() => {
        data = memoryStorage();
    });

    it("A1: el switch sustituye token, activeOrgId y orgRole", () => {
        const loggedIn = authReducer(
            undefined,
            loginSuccess({
                user,
                token: tokenWithOrg(1, "trainer"),
                refreshToken: "refresh-1",
            })
        );
        expect(loggedIn.activeOrgId).toBe(1);
        expect(loggedIn.orgRole).toBe("trainer");

        const switched = authReducer(
            loggedIn,
            orgSwitched({
                accessToken: "access-2",
                refreshToken: "refresh-2",
                activeOrgId: 2,
                orgRole: "org_owner",
            })
        );

        expect(switched.token).toBe("access-2");
        expect(switched.activeOrgId).toBe(2);
        expect(switched.orgRole).toBe("org_owner");
        expect(switched.error).toBeNull();
        expect(data.get(AUTH_CONFIG.TOKEN_KEY)).toBe("access-2");
        expect(data.get(AUTH_CONFIG.REFRESH_KEY)).toBe("refresh-2");
        expect(data.get(AUTH_CONFIG.LAST_ORG_KEY)).toBe("2");
    });

    it("A3: recargar mantiene la org activa", async () => {
        data.set(AUTH_CONFIG.TOKEN_KEY, tokenWithOrg(7, "org_manager"));
        data.set(AUTH_CONFIG.USER_KEY, JSON.stringify(user));
        const store = configureStore({ reducer: { auth: authReducer } });

        await store.dispatch(hydrateAuth());

        const auth = store.getState().auth;
        expect(auth.isAuthenticated).toBe(true);
        expect(auth.activeOrgId).toBe(7);
        expect(auth.orgRole).toBe("org_manager");
        expect(auth.error).toBeNull();
    });

    it("un refresh correcto alinea la org con el access token nuevo", () => {
        const store = configureStore({ reducer: { auth: authReducer } });
        store.dispatch(
            loginSuccess({
                user,
                token: tokenWithOrg(1, "trainer"),
                refreshToken: "refresh-1",
            })
        );

        store.dispatch({
            type: SESSION_ORG_SYNCED,
            payload: {
                activeOrgId: 4,
                orgRole: "org_owner",
                token: tokenWithOrg(4, "org_owner"),
            },
        });

        expect(store.getState().auth.activeOrgId).toBe(4);
        expect(store.getState().auth.orgRole).toBe("org_owner");
    });

    it("el logout borra el atajo y la sesión caducada lo conserva", async () => {
        const store = configureStore({ reducer: { auth: authReducer } });
        store.dispatch(
            orgSwitched({
                accessToken: "access-2",
                refreshToken: "refresh-2",
                activeOrgId: 2,
                orgRole: "org_owner",
            })
        );
        expect(data.get(AUTH_CONFIG.LAST_ORG_KEY)).toBe("2");

        store.dispatch(sessionExpired());
        expect(store.getState().auth.activeOrgId).toBeNull();
        expect(data.get(AUTH_CONFIG.LAST_ORG_KEY)).toBe("2");
        expect(data.has(AUTH_CONFIG.TOKEN_KEY)).toBe(false);

        data.set(AUTH_CONFIG.LAST_ORG_KEY, "2");
        await store.dispatch(logout());
        expect(data.has(AUTH_CONFIG.LAST_ORG_KEY)).toBe(false);
        expect(store.getState().auth.activeOrgId).toBeNull();
        expect(store.getState().auth.error).toBeNull();
    });
});
