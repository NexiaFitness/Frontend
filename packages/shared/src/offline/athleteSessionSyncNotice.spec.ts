/**
 * athleteSessionSyncNotice.spec.ts — Cancelada y 403 se pueden ver a la vez.
 */

import { beforeEach, describe, expect, it } from "vitest";
import {
    getAthleteSyncNotice,
    getAthleteSyncNoticeState,
    setAthleteSyncNotice,
    setAthleteSyncNoticeState,
} from "./athleteSessionSyncNotice";

describe("athleteSessionSyncNotice", () => {
    beforeEach(() => {
        setAthleteSyncNotice(null);
    });

    it("guarda cancelada y 403 juntos", () => {
        setAthleteSyncNoticeState({
            sessionClosed: true,
            closedSessionIds: [11],
            forbidden: true,
        });
        const state = getAthleteSyncNoticeState();
        expect(state.sessionClosed).toBe(true);
        expect(state.forbidden).toBe(true);
        expect(state.closedSessionIds).toEqual([11]);
        expect(getAthleteSyncNotice()).toBe("session_closed");
    });

    it("un aviso suelto de 403 no borra una cancelada ya vista", () => {
        setAthleteSyncNotice("session_closed", [11]);
        setAthleteSyncNotice("forbidden");
        const state = getAthleteSyncNoticeState();
        expect(state.sessionClosed).toBe(true);
        expect(state.forbidden).toBe(true);
    });
});
