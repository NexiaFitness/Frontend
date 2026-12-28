/**
 * athleteSessionRetryPolicy.spec.ts — Espera creciente y qué no se reintenta solo.
 */

import { describe, expect, it } from "vitest";
import {
    nextPortalSyncRetryDelayMs,
    PORTAL_SYNC_RETRY_BASE_MS,
    PORTAL_SYNC_RETRY_MAX_MS,
    shouldAutoRetryPortalSync,
} from "./athleteSessionRetryPolicy";

describe("nextPortalSyncRetryDelayMs", () => {
    it("empieza en 15 s y dobla hasta 2 min", () => {
        expect(nextPortalSyncRetryDelayMs(0)).toBe(PORTAL_SYNC_RETRY_BASE_MS);
        expect(nextPortalSyncRetryDelayMs(1)).toBe(30_000);
        expect(nextPortalSyncRetryDelayMs(2)).toBe(60_000);
        expect(nextPortalSyncRetryDelayMs(3)).toBe(PORTAL_SYNC_RETRY_MAX_MS);
        expect(nextPortalSyncRetryDelayMs(8)).toBe(PORTAL_SYNC_RETRY_MAX_MS);
    });
});

describe("shouldAutoRetryPortalSync", () => {
    it("no reintenta solo un 403 ni una sesión cerrada", () => {
        expect(
            shouldAutoRetryPortalSync({
                retryableSessionIds: [11, 22],
                forbiddenSessionIds: [11],
                closedSessionIds: [22],
            })
        ).toBe(false);
    });

    it("sí reintenta un 5xx que sigue en cola", () => {
        expect(
            shouldAutoRetryPortalSync({
                retryableSessionIds: [11],
                forbiddenSessionIds: [],
                closedSessionIds: [],
            })
        ).toBe(true);
    });
});
