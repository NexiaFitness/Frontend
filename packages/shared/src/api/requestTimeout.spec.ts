/**
 * requestTimeout.spec.ts — El plazo de una petición no usa el timeout de RTK.
 * Contexto: al cambiar de empresa se abortan las peticiones en curso. El plazo
 * tiene que cortarlas sin «Illegal invocation» y seguir devolviendo TIMEOUT_ERROR.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import type { FetchArgs } from "@reduxjs/toolkit/query";

import { runWithRequestTimeout } from "./requestTimeout";

function signalOf(next: string | FetchArgs): AbortSignal {
    if (typeof next === "string" || next.signal == null) {
        throw new Error("la petición no lleva señal");
    }
    return next.signal;
}

afterEach(() => {
    vi.useRealTimers();
});

describe("runWithRequestTimeout", () => {
    it("al abortar el padre corta la petición y no deja el timeout de RTK", async () => {
        const parent = new AbortController();
        const result = await runWithRequestTimeout(
            { url: "/organizations/me", timeout: 30_000 },
            parent.signal,
            "getMyOrganizations",
            (next) => {
                expect(typeof next === "string" ? undefined : next.timeout).toBeUndefined();
                const signal = signalOf(next);
                parent.abort();
                expect(signal.aborted).toBe(true);
                return Promise.resolve({ error: { status: "FETCH_ERROR" as const, error: "aborted" } });
            },
        );
        expect(result.error?.status).toBe("FETCH_ERROR");
    });

    it("el plazo agotado es TIMEOUT_ERROR", async () => {
        vi.useFakeTimers();
        const parent = new AbortController();
        const pending = runWithRequestTimeout(
            { url: "/organizations/me", timeout: 1_000 },
            parent.signal,
            "home",
            (next) => new Promise((resolve) => {
                signalOf(next).addEventListener("abort", () => {
                    resolve({ error: { status: "FETCH_ERROR" as const, error: "corte" } });
                });
            }),
        );
        await vi.advanceTimersByTimeAsync(1_000);
        const result = await pending;
        expect(result.error?.status).toBe("TIMEOUT_ERROR");
    });

    it("una subida no arma plazo", async () => {
        const parent = new AbortController();
        await runWithRequestTimeout(
            { url: "/files", method: "POST", body: new FormData() },
            parent.signal,
            "upload",
            async (next) => {
                expect(typeof next === "string" ? undefined : next.signal).toBeUndefined();
                expect(typeof next === "string" ? undefined : next.timeout).toBeUndefined();
                return { data: null };
            },
        );
    });
});
