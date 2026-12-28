/**
 * athleteSessionSync.completeGate.spec.ts — Un 4xx no puede cerrar la sesión.
 * Reproduce el camino: serie rechazada, pendingCompletes igual se ejecuta.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";
import { removePendingExecution } from "./athleteSessionDb";
import { finishOnlineSession, flushPendingSessionSync } from "./athleteSessionSync";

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
    removePendingTimedResult: vi.fn(async (id: string) => {
        pending.timed = pending.timed.filter((row) => row.id !== id);
    }),
    removePendingExerciseNote: vi.fn(async (id: string) => {
        pending.notes = pending.notes.filter((row) => row.id !== id);
    }),
    removePendingLog: vi.fn(async (id: string) => {
        pending.logs = pending.logs.filter((row) => row.id !== id);
    }),
    removePendingComplete: vi.fn(async (sessionId: number) => {
        pending.completes = pending.completes.filter((row) => row.sessionId !== sessionId);
    }),
    addPendingExecution: vi.fn(async (row: Record<string, unknown>) => {
        pending.executions = pending.executions.filter((item) => item.id !== row.id).concat(row);
    }),
    addPendingTimedResult: vi.fn(async (row: Record<string, unknown>) => {
        pending.timed = pending.timed.filter((item) => item.id !== row.id).concat(row);
    }),
    addPendingExerciseNote: vi.fn(async (row: Record<string, unknown>) => {
        pending.notes = pending.notes.filter((item) => item.id !== row.id).concat(row);
    }),
    addPendingLog: vi.fn(async (row: Record<string, unknown>) => {
        pending.logs = pending.logs.filter((item) => item.id !== row.id).concat(row);
    }),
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

describe("flushPendingSessionSync no cierra con cola rechazada", () => {
    beforeEach(() => {
        pending.executions = [];
        pending.timed = [];
        pending.notes = [];
        pending.logs = [];
        pending.completes = [{ sessionId: 77, ts: 1 }];
        vi.mocked(removePendingExecution).mockImplementation(async (id: string) => {
            pending.executions = pending.executions.filter((row) => row.id !== id);
        });
    });

    it("un 422 de execution deja la serie y no completa la sesión", async () => {
        pending.executions = [
            {
                id: "e1",
                sessionId: 77,
                stepKey: "k1",
                payload: {
                    training_session_id: 77,
                    step_key: "k1",
                    exercise_id: 1,
                    weight_kg: 40,
                    reps: 10,
                    rpe: 75,
                },
                ts: 1,
                retryCount: 0,
            },
        ];
        const sync = adapter({
            postExecution: vi.fn().mockRejectedValue({ status: 422 }),
        });

        const result = await flushPendingSessionSync(77, sync);

        expect(sync.postExecution).toHaveBeenCalledTimes(1);
        expect(pending.executions).toHaveLength(1);
        expect(pending.executions[0]?.rejected).toBe(true);
        expect(sync.completeSession).not.toHaveBeenCalled();
        expect(result.syncedCompletes).toBe(0);
        expect(pending.completes).toHaveLength(1);
    });

    it("una serie ya rechazada no se reenvía sola", async () => {
        pending.executions = [
            {
                id: "e1",
                sessionId: 77,
                stepKey: "k1",
                payload: {
                    training_session_id: 77,
                    step_key: "k1",
                    exercise_id: 1,
                    weight_kg: 40,
                    reps: 10,
                    rpe: 75,
                },
                ts: 1,
                retryCount: 1,
                rejected: true,
            },
        ];
        const sync = adapter({
            postExecution: vi.fn().mockRejectedValue({ status: 422 }),
        });

        await flushPendingSessionSync(77, sync);

        expect(sync.postExecution).not.toHaveBeenCalled();
        expect(pending.executions).toHaveLength(1);
        expect(pending.executions[0]?.rejected).toBe(true);
        expect(sync.completeSession).not.toHaveBeenCalled();
    });

    it("un 422 de timed result no completa la sesión", async () => {
        pending.timed = [
            {
                id: "t1",
                sessionId: 77,
                stepKey: "g1-timed",
                payload: {
                    training_session_id: 77,
                    group_id: "g1",
                    step_key: "g1-timed",
                    timed_mode: "amrap",
                    rounds_completed: 5,
                },
                ts: 1,
                retryCount: 0,
            },
        ];
        const sync = adapter({
            postTimedResult: vi.fn().mockRejectedValue({ status: 422 }),
        });

        await flushPendingSessionSync(77, sync);

        expect(pending.timed).toHaveLength(1);
        expect(sync.completeSession).not.toHaveBeenCalled();
    });

    it("un 422 de nota no completa la sesión", async () => {
        pending.notes = [
            {
                id: "n1",
                sessionId: 77,
                blockExerciseId: 3,
                athleteNote: "nota",
                ts: 1,
                retryCount: 0,
            },
        ];
        const sync = adapter({
            putExerciseNote: vi.fn().mockRejectedValue({ status: 422 }),
        });

        await flushPendingSessionSync(77, sync);

        expect(pending.notes).toHaveLength(1);
        expect(sync.completeSession).not.toHaveBeenCalled();
    });

    it("un 422 de registro manual no completa la sesión", async () => {
        pending.logs = [
            {
                id: "l1",
                sessionId: 77,
                blockExerciseId: 3,
                payload: { actual_reps: "8", actual_sets: 1 },
                ts: 1,
                retryCount: 0,
            },
        ];
        const sync = adapter({
            updateExercise: vi.fn().mockRejectedValue({ status: 422 }),
        });

        await flushPendingSessionSync(77, sync);

        expect(pending.logs).toHaveLength(1);
        expect(sync.completeSession).not.toHaveBeenCalled();
    });
});

describe("finishOnlineSession no cierra con cola rechazada", () => {
    beforeEach(() => {
        pending.executions = [
            {
                id: "e1",
                sessionId: 77,
                stepKey: "k1",
                payload: {
                    training_session_id: 77,
                    step_key: "k1",
                    exercise_id: 1,
                    rpe: 75,
                },
                ts: 1,
                retryCount: 0,
            },
        ];
        pending.timed = [];
        pending.notes = [];
        pending.logs = [];
        pending.completes = [];
    });

    it("tras flush con 422 no llama completeSession", async () => {
        const sync = adapter({
            postExecution: vi.fn().mockRejectedValue({ status: 422 }),
        });

        await expect(finishOnlineSession(77, sync)).rejects.toThrow(
            "El servidor no aceptó un registro guardado en el móvil"
        );
        expect(sync.completeSession).not.toHaveBeenCalled();
        expect(pending.executions).toHaveLength(1);
    });

    it("si queda trabajo sin rechazo, el cierre dice pendiente de enviar", async () => {
        pending.executions = [
            {
                id: "e1",
                sessionId: 77,
                stepKey: "k1",
                payload: {
                    training_session_id: 77,
                    step_key: "k1",
                    exercise_id: 1,
                    weight_kg: 40,
                    reps: 10,
                },
                ts: 1,
                retryCount: 0,
            },
        ];
        vi.mocked(removePendingExecution).mockImplementation(async () => undefined);
        const sync = adapter({
            postExecution: vi.fn().mockResolvedValue(undefined),
        });

        await expect(finishOnlineSession(77, sync)).rejects.toThrow(
            "Hay registros pendientes de enviar. Se sincronizarán al recuperar la red."
        );
        expect(sync.completeSession).not.toHaveBeenCalled();
        expect(pending.executions[0]?.rejected).toBeUndefined();
    });
});
