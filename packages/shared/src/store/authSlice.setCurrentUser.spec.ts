/**
 * authSlice.setCurrentUser.spec.ts — El usuario actual también queda en storage.
 * Contexto: tras PUT /auth/me, un reload hidrata desde USER_KEY.
 * Notas de mantenimiento: si setCurrentUser no escribe storage, el nombre vuelve al anterior.
 * @author Frontend Team
 * @since 14.0.20
 */

import { beforeEach, describe, expect, it, vi } from "vitest";
import { AUTH_CONFIG } from "../config/constants";
import type { User } from "../types/auth";

const storageMock = vi.hoisted(() => ({
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
}));

vi.mock("@nexia/shared/storage/IStorage", () => ({
    storage: storageMock,
}));

vi.mock("@nexia/shared/api/authApi", () => ({
    authApi: { endpoints: {} },
}));

import authReducer, { setCurrentUser } from "./authSlice";

const updatedUser: User = {
    id: 19,
    email: "nexiafitness.demo@gmail.com",
    nombre: "NexiaQA",
    apellidos: "Demo",
    role: "trainer",
    is_active: true,
    is_verified: true,
};

describe("authSlice setCurrentUser", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("guarda el usuario actualizado en storage", () => {
        const next = authReducer(undefined, setCurrentUser(updatedUser));

        expect(next.user).toEqual(updatedUser);
        expect(next.isAuthenticated).toBe(true);
        expect(storageMock.setItem).toHaveBeenCalledWith(
            AUTH_CONFIG.USER_KEY,
            JSON.stringify(updatedUser)
        );
    });
});
