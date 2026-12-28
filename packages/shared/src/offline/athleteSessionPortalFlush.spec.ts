/**
 * athleteSessionPortalFlush.spec.ts — El portal drena todas las sesiones con cola.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";
import { flushAllPendingAthleteSessions } from "./athleteSessionPortalFlush";
import { AthleteSyncAuthError } from "./athleteSessionSyncErrors";

const pending = {
    executions: [] as Array<Record<string, unknown>>,
    timed: [] as Array<Record<string, unknown>>,
    notes: [] as Array<Record<string, unknown>>,
    logs: [] as Array<Record<string, unknown>>,
    completes: [] as Array<{ sessionId: number; ts: number }>,
};

vi.mock("./athleteSessionDb", async () => {
    const actual = await vi.importActual<typeof import("./athleteSessionDb")>("./athleteSessionDb");
    return {
        ...actual,
        isIndexedDbAvailable: () => true,
        listSessionIdsWithPendingWork: async () => {
            const ids = new Set<number>();
            for (const row of pending.executions) ids.add(row.sessionId as number);
            for (const row of pending.completes) ids.add(row.sessionId);
            return [...ids].sort((a, b) => a - b);
        },
        getPendingExecutions: async (sessionId?: number) =>
            sessionId == null
                ? pending.executions
                : pending.executions.filter((row) => row.sessionId === sessionId),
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
        removePendingComplete: vi.fn(async (sessionId: number) => {
            pending.completes = pending.completes.filter((row) => row.sessionId !== sessionId);
        }),
        addPendingExecution: vi.fn(),
        addPendingTimedResult: vi.fn(),
        addPendingExerciseNote: vi.fn(),
        addPendingLog: vi.fn(),
        getSessionSnapshot: async () => null,
        saveSessionSnapshot: vi.fn(),
        clearSessionOfflineData: vi.fn(),
    };
});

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

describe("flushAllPendingAthleteSessions", () => {
    beforeEach(() => {
        pending.executions = [
            {
                id: "e1",
                sessionId: 11,
                stepKey: "k1",
                payload: { training_session_id: 11, step_key: "k1", exercise_id: 1 },
                ts: 1,
                retryCount: 0,
            },
            {
                id: "e2",
                sessionId: 22,
                stepKey: "k2",
                payload: { training_session_id: 22, step_key: "k2", exercise_id: 1 },
                ts: 1,
                retryCount: 0,
            },
        ];
        pending.timed = [];
        pending.notes = [];
        pending.logs = [];
        pending.completes = [
            { sessionId: 11, ts: 1 },
            { sessionId: 22, ts: 1 },
        ];
    });

    it("envía la cola de cada sesión pendiente y cierra si no queda trabajo", async () => {
        const adapter = {
            updateExercise: vi.fn(),
            completeSession: vi.fn().mockResolvedValue(undefined),
            postExecution: vi.fn().mockResolvedValue(undefined),
            postTimedResult: vi.fn(),
            putExerciseNote: vi.fn(),
        };

        const result = await flushAllPendingAthleteSessions(adapter);

        expect(result.sessionIds).toEqual([11, 22]);
        expect(adapter.postExecution).toHaveBeenCalledTimes(2);
        expect(adapter.completeSession).toHaveBeenCalledTimes(2);
        expect(pending.executions).toHaveLength(0);
        expect(pending.completes).toHaveLength(0);
    });

    it("un 401 para el drenaje del resto de sesiones", async () => {
        const adapter = {
            updateExercise: vi.fn(),
            completeSession: vi.fn(),
            postExecution: vi.fn().mockRejectedValue({ status: 401 }),
            postTimedResult: vi.fn(),
            putExerciseNote: vi.fn(),
        };

        await expect(flushAllPendingAthleteSessions(adapter)).rejects.toBeInstanceOf(
            AthleteSyncAuthError
        );
        expect(adapter.postExecution).toHaveBeenCalledTimes(1);
        expect(pending.executions).toHaveLength(2);
        expect(adapter.completeSession).not.toHaveBeenCalled();
    });

    it("si la primera sesión está cancelada, envía la siguiente y no borra la cola", async () => {
        const adapter = {
            updateExercise: vi.fn(),
            completeSession: vi.fn().mockResolvedValue(undefined),
            postExecution: vi.fn().mockImplementation(async (payload: { training_session_id: number }) => {
                if (payload.training_session_id === 11) {
                    throw {
                        status: 403,
                        data: { detail: "Esta sesión no admite registro." },
                    };
                }
            }),
            postTimedResult: vi.fn(),
            putExerciseNote: vi.fn(),
        };

        const result = await flushAllPendingAthleteSessions(adapter);

        expect(result.closedSessionIds).toEqual([11]);
        expect(adapter.postExecution).toHaveBeenCalledTimes(2);
        expect(adapter.completeSession).toHaveBeenCalledTimes(1);
        expect(adapter.completeSession).toHaveBeenCalledWith(22);
        expect(pending.executions.map((row) => row.sessionId)).toEqual([11]);
        expect(pending.completes.map((row) => row.sessionId)).toEqual([11]);
    });

    it("un 5xx de una sesión no impide enviar la siguiente", async () => {
        const adapter = {
            updateExercise: vi.fn(),
            completeSession: vi.fn().mockResolvedValue(undefined),
            postExecution: vi.fn().mockImplementation(async (payload: { training_session_id: number }) => {
                if (payload.training_session_id === 11) {
                    throw { status: 503 };
                }
            }),
            postTimedResult: vi.fn(),
            putExerciseNote: vi.fn(),
        };

        const result = await flushAllPendingAthleteSessions(adapter);

        expect(result.hadTransient).toBe(true);
        expect(adapter.postExecution).toHaveBeenCalledTimes(2);
        expect(adapter.completeSession).toHaveBeenCalledWith(22);
        expect(pending.executions.map((row) => row.sessionId)).toEqual([11]);
    });

    it("un 403 de permisos no para la siguiente y queda en forbiddenSessionIds", async () => {
        const adapter = {
            updateExercise: vi.fn(),
            completeSession: vi.fn().mockResolvedValue(undefined),
            postExecution: vi.fn().mockImplementation(async (payload: { training_session_id: number }) => {
                if (payload.training_session_id === 11) {
                    throw {
                        status: 403,
                        data: { detail: "Athlete role required" },
                    };
                }
            }),
            postTimedResult: vi.fn(),
            putExerciseNote: vi.fn(),
        };

        const result = await flushAllPendingAthleteSessions(adapter);

        expect(result.forbidden).toBe(true);
        expect(result.forbiddenSessionIds).toEqual([11]);
        expect(adapter.postExecution).toHaveBeenCalledTimes(2);
        expect(adapter.completeSession).toHaveBeenCalledWith(22);
        expect(pending.executions.map((row) => row.sessionId)).toEqual([11]);
    });

    it("si coinciden cancelada y 403, informa de las dos", async () => {
        pending.executions = [
            {
                id: "e1",
                sessionId: 11,
                stepKey: "k1",
                payload: { training_session_id: 11, step_key: "k1", exercise_id: 1 },
                ts: 1,
                retryCount: 0,
            },
            {
                id: "e2",
                sessionId: 22,
                stepKey: "k2",
                payload: { training_session_id: 22, step_key: "k2", exercise_id: 1 },
                ts: 1,
                retryCount: 0,
            },
        ];
        const adapter = {
            updateExercise: vi.fn(),
            completeSession: vi.fn(),
            postExecution: vi.fn().mockImplementation(async (payload: { training_session_id: number }) => {
                if (payload.training_session_id === 11) {
                    throw {
                        status: 403,
                        data: { detail: "Esta sesión no admite registro." },
                    };
                }
                throw {
                    status: 403,
                    data: { detail: "Athlete role required" },
                };
            }),
            postTimedResult: vi.fn(),
            putExerciseNote: vi.fn(),
        };

        const result = await flushAllPendingAthleteSessions(adapter);

        expect(result.closedSessionIds).toEqual([11]);
        expect(result.forbiddenSessionIds).toEqual([22]);
        expect(result.forbidden).toBe(true);
    });

    it("la falta de red para el resto de sesiones", async () => {
        const adapter = {
            updateExercise: vi.fn(),
            completeSession: vi.fn(),
            postExecution: vi.fn().mockRejectedValue({ status: "FETCH_ERROR" }),
            postTimedResult: vi.fn(),
            putExerciseNote: vi.fn(),
        };

        await expect(flushAllPendingAthleteSessions(adapter)).rejects.toEqual({
            status: "FETCH_ERROR",
        });
        expect(adapter.postExecution).toHaveBeenCalledTimes(1);
        expect(pending.executions).toHaveLength(2);
        expect(adapter.completeSession).not.toHaveBeenCalled();
    });
});
