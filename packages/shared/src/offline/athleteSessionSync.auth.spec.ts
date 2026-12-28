/**
 * athleteSessionSync.auth.spec.ts — 401 y 403 que no son el plazo no rechazan la cola.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";
import { finishOnlineSession, flushPendingSessionSync } from "./athleteSessionSync";
import {
    AthleteSyncAuthError,
    AthleteSyncForbiddenError,
    AthleteSyncSessionClosedError,
    athleteSyncStopMessage,
    isForbiddenKeepQueueSyncError,
    isSessionClosedSyncError,
    isTransientSyncError,
} from "./athleteSessionSyncErrors";

const pending = {
    executions: [] as Array<Record<string, unknown>>,
    timed: [] as Array<Record<string, unknown>>,
    notes: [] as Array<Record<string, unknown>>,
    logs: [] as Array<Record<string, unknown>>,
    completes: [] as Array<{ sessionId: number; ts: number }>,
};

vi.mock("./athleteSessionDb", () => ({
    isIndexedDbAvailable: () => true,
    getPendingExecutions: async () => pending.executions,
    getPendingTimedResults: async () => pending.timed,
    getPendingExerciseNotes: async () => pending.notes,
    getPendingLogs: async () => pending.logs,
    getPendingCompletes: async () => pending.completes,
    removePendingExecution: vi.fn(async (id: string) => {
        pending.executions = pending.executions.filter((row) => row.id !== id);
    }),
    removePendingTimedResult: vi.fn(),
    removePendingExerciseNote: vi.fn(),
    removePendingLog: vi.fn(),
    removePendingComplete: vi.fn(),
    addPendingExecution: vi.fn(async (row: Record<string, unknown>) => {
        pending.executions = pending.executions.filter((item) => item.id !== row.id).concat(row);
    }),
    addPendingTimedResult: vi.fn(),
    addPendingExerciseNote: vi.fn(),
    addPendingLog: vi.fn(),
    getSessionSnapshot: async () => null,
    saveSessionSnapshot: vi.fn(),
    clearSessionOfflineData: vi.fn(),
}));

vi.mock("./athleteSessionQueueDedupe", async () => {
    const actual = await vi.importActual<typeof import("./athleteSessionQueueDedupe")>(
        "./athleteSessionQueueDedupe"
    );
    return {
        ...actual,
        pruneSupersededExecutions: vi.fn(async () => undefined),
        pruneSupersededTimedResults: vi.fn(async () => undefined),
        pruneSupersededExerciseNotes: vi.fn(async () => undefined),
        pruneSupersededLogs: vi.fn(async () => undefined),
    };
});

function adapter(overrides: Record<string, unknown> = {}) {
    return {
        updateExercise: vi.fn(),
        completeSession: vi.fn().mockResolvedValue(undefined),
        postExecution: vi.fn(),
        postTimedResult: vi.fn(),
        putExerciseNote: vi.fn(),
        ...overrides,
    };
}

function queuedSet(id: string, stepKey: string) {
    return {
        id,
        sessionId: 77,
        stepKey,
        payload: {
            training_session_id: 77,
            step_key: stepKey,
            exercise_id: 1,
            weight_kg: 40,
            reps: 10,
        },
        ts: 1,
        retryCount: 0,
    };
}

describe("clasificar 401 y 403", () => {
    it("401 no es transitorio ni un rechazo de dato", () => {
        expect(isTransientSyncError({ status: 401 })).toBe(false);
        expect(athleteSyncStopMessage({ status: 401 })).toMatch(/caducado/);
    });

    it("403 de plazo no se trata como permiso genérico", () => {
        expect(
            isForbiddenKeepQueueSyncError({
                status: 403,
                data: { detail: "El plazo de registro cerró" },
            })
        ).toBe(false);
        expect(
            isForbiddenKeepQueueSyncError({
                status: 403,
                data: { detail: "Athlete role required" },
            })
        ).toBe(true);
        expect(
            isSessionClosedSyncError({
                status: 403,
                data: { detail: "Esta sesión no admite registro." },
            })
        ).toBe(true);
        expect(
            isForbiddenKeepQueueSyncError({
                status: 403,
                data: { detail: "Esta sesión no admite registro." },
            })
        ).toBe(false);
    });
});

describe("flushPendingSessionSync 401 y 403", () => {
    beforeEach(() => {
        pending.executions = [queuedSet("e1", "k1"), queuedSet("e2", "k2")];
        pending.timed = [];
        pending.notes = [];
        pending.logs = [];
        pending.completes = [{ sessionId: 77, ts: 1 }];
    });

    it("un 401 para el envío y deja toda la cola sin rejected", async () => {
        const sync = adapter({
            postExecution: vi.fn().mockRejectedValue({ status: 401 }),
        });

        await expect(flushPendingSessionSync(77, sync)).rejects.toBeInstanceOf(
            AthleteSyncAuthError
        );
        expect(sync.postExecution).toHaveBeenCalledTimes(1);
        expect(pending.executions).toHaveLength(2);
        expect(pending.executions.every((row) => row.rejected !== true)).toBe(true);
        expect(sync.completeSession).not.toHaveBeenCalled();
        expect(pending.completes).toHaveLength(1);
    });

    it("un 403 de sesión cancelada para esa sesión y no marca rejected", async () => {
        const sync = adapter({
            postExecution: vi.fn().mockRejectedValue({
                status: 403,
                data: { detail: "Esta sesión no admite registro." },
            }),
        });

        await expect(flushPendingSessionSync(77, sync)).rejects.toBeInstanceOf(
            AthleteSyncSessionClosedError
        );
        expect(pending.executions).toHaveLength(2);
        expect(pending.executions.every((row) => row.rejected !== true)).toBe(true);
        expect(sync.completeSession).not.toHaveBeenCalled();
    });

    it("un 403 que no es el plazo para el envío y no marca rejected", async () => {
        const sync = adapter({
            postExecution: vi.fn().mockRejectedValue({
                status: 403,
                data: { detail: "Athlete role required" },
            }),
        });

        await expect(flushPendingSessionSync(77, sync)).rejects.toBeInstanceOf(
            AthleteSyncForbiddenError
        );
        expect(pending.executions).toHaveLength(2);
        expect(pending.executions.every((row) => row.rejected !== true)).toBe(true);
        expect(sync.completeSession).not.toHaveBeenCalled();
    });

    it("finishOnlineSession con 401 no cierra ni rechaza", async () => {
        const sync = adapter({
            postExecution: vi.fn().mockRejectedValue({ status: 401 }),
        });

        await expect(finishOnlineSession(77, sync)).rejects.toBeInstanceOf(AthleteSyncAuthError);
        expect(sync.completeSession).not.toHaveBeenCalled();
        expect(pending.executions[0]?.rejected).toBeUndefined();
    });
});
