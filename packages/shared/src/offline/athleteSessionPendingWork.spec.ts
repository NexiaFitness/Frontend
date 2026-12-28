/**
 * athleteSessionPendingWork.spec.ts — Descartar la cola no cierra la sesión.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";
import {
    discardUnsyncedWork,
    dropPendingExecutionsForStep,
    hasInvalidEffortInPendingExecutions,
    listRejectedWorkLabels,
    stripInvalidEffortFromPendingExecutions,
    subscribePendingAthleteWorkChanged,
} from "./athleteSessionPendingWork";
import { flushPendingSessionSync } from "./athleteSessionSync";

const pending = {
    executions: [] as Array<Record<string, unknown>>,
    timed: [] as Array<Record<string, unknown>>,
    notes: [] as Array<Record<string, unknown>>,
    logs: [] as Array<Record<string, unknown>>,
    completes: [] as Array<{ sessionId: number; ts: number }>,
    snapshot: null as Record<string, unknown> | null,
};

vi.mock("./athleteSessionDb", () => ({
    isIndexedDbAvailable: () => true,
    getPendingExecutions: async () => pending.executions,
    getPendingTimedResults: async () => pending.timed,
    getPendingExerciseNotes: async () => pending.notes,
    getPendingLogs: async () => pending.logs,
    getPendingCompletes: async () => pending.completes,
    getSessionSnapshot: async () => pending.snapshot,
    saveSessionSnapshot: vi.fn(async (snapshot: Record<string, unknown>) => {
        pending.snapshot = snapshot;
    }),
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
    addPendingTimedResult: vi.fn(),
    addPendingExerciseNote: vi.fn(),
    addPendingLog: vi.fn(),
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

describe("discardUnsyncedWork", () => {
    beforeEach(() => {
        pending.executions = [
            {
                id: "e1",
                sessionId: 77,
                stepKey: "k1",
                payload: { training_session_id: 77, step_key: "k1", exercise_id: 1, set_index: 1 },
                ts: 1,
                retryCount: 0,
                rejected: true,
            },
        ];
        pending.timed = [];
        pending.notes = [];
        pending.logs = [];
        pending.completes = [{ sessionId: 77, ts: 1 }];
        pending.snapshot = {
            sessionId: 77,
            flatExercises: [{ stepKey: "k1", name: "Press de Banca", setIndex: 1 }],
            localExecutions: [{ step_key: "k1", exercise_id: 1, weight_kg: 40, reps: 10 }],
        };
    });

    it("quita el cierre en cola y no completa la sesión al sincronizar", async () => {
        await discardUnsyncedWork(77);

        expect(pending.executions).toHaveLength(0);
        expect(pending.completes).toHaveLength(0);
        expect(pending.snapshot?.localExecutions).toEqual([]);

        const completeSession = vi.fn().mockResolvedValue(undefined);
        await flushPendingSessionSync(77, {
            updateExercise: vi.fn(),
            completeSession,
            postExecution: vi.fn(),
            postTimedResult: vi.fn(),
            putExerciseNote: vi.fn(),
        });

        expect(completeSession).not.toHaveBeenCalled();
    });

    it("solo ofrece enviar sin esfuerzo si una serie pendiente trae un esfuerzo fuera de 1–10", async () => {
        pending.executions = [
            {
                id: "e1",
                sessionId: 77,
                stepKey: "k1",
                payload: { training_session_id: 77, step_key: "k1", exercise_id: 1, rpe: 8 },
                ts: 1,
                retryCount: 0,
            },
        ];
        expect(await hasInvalidEffortInPendingExecutions(77)).toBe(false);

        pending.executions[0] = {
            ...pending.executions[0],
            payload: { training_session_id: 77, step_key: "k1", exercise_id: 1, rpe: 75 },
        };
        expect(await hasInvalidEffortInPendingExecutions(77)).toBe(true);
    });

    it("descarta solo la serie rechazada y deja la válida pendiente de enviar", async () => {
        pending.executions = [
            {
                id: "e1",
                sessionId: 77,
                stepKey: "k1",
                payload: { training_session_id: 77, step_key: "k1", exercise_id: 1, set_index: 1 },
                ts: 1,
                retryCount: 1,
                rejected: true,
            },
            {
                id: "e2",
                sessionId: 77,
                stepKey: "k2",
                payload: { training_session_id: 77, step_key: "k2", exercise_id: 1, set_index: 2 },
                ts: 2,
                retryCount: 0,
            },
        ];
        pending.snapshot = {
            sessionId: 77,
            flatExercises: [
                { stepKey: "k1", name: "Press de Banca", setIndex: 1 },
                { stepKey: "k2", name: "Press de Banca", setIndex: 2 },
            ],
            localExecutions: [
                { step_key: "k1", exercise_id: 1, weight_kg: 40, reps: 10 },
                { step_key: "k2", exercise_id: 1, weight_kg: 42, reps: 8 },
            ],
        };

        expect(await listRejectedWorkLabels(77)).toEqual(["Press de Banca · serie 1"]);
        expect(await discardUnsyncedWork(77)).toBe(1);
        expect(pending.executions).toEqual([
            expect.objectContaining({ id: "e2", stepKey: "k2" }),
        ]);
        expect(pending.snapshot?.localExecutions).toEqual([
            { step_key: "k2", exercise_id: 1, weight_kg: 42, reps: 8 },
        ]);
        expect(pending.completes).toHaveLength(0);
    });

    it("si se reescribió la misma serie, descarta el rechazo y conserva el registro válido", async () => {
        pending.executions = [
            {
                id: "e1",
                sessionId: 77,
                stepKey: "k1",
                payload: { training_session_id: 77, step_key: "k1", exercise_id: 1, set_index: 1, rpe: 75 },
                ts: 1,
                retryCount: 1,
                rejected: true,
            },
            {
                id: "e2",
                sessionId: 77,
                stepKey: "k1",
                payload: { training_session_id: 77, step_key: "k1", exercise_id: 1, set_index: 1 },
                ts: 2,
                retryCount: 0,
            },
        ];
        pending.snapshot = {
            sessionId: 77,
            flatExercises: [{ stepKey: "k1", name: "Press de Banca", setIndex: 1 }],
            localExecutions: [{ step_key: "k1", exercise_id: 1, weight_kg: 40, reps: 10 }],
        };

        expect(await discardUnsyncedWork(77)).toBe(1);
        expect(pending.executions).toEqual([
            expect.objectContaining({ id: "e2", stepKey: "k1" }),
        ]);
        expect(pending.snapshot?.localExecutions).toEqual([
            { step_key: "k1", exercise_id: 1, weight_kg: 40, reps: 10 },
        ]);
    });

    it("al corregir con red retira el rechazado de esa misma serie", async () => {
        pending.executions = [
            {
                id: "e1",
                sessionId: 77,
                stepKey: "k1",
                payload: { training_session_id: 77, step_key: "k1", exercise_id: 1, rpe: 75 },
                ts: 1,
                retryCount: 1,
                rejected: true,
            },
            {
                id: "e2",
                sessionId: 77,
                stepKey: "k2",
                payload: { training_session_id: 77, step_key: "k2", exercise_id: 1 },
                ts: 2,
                retryCount: 0,
            },
        ];

        await dropPendingExecutionsForStep(77, "k1");

        expect(pending.executions).toEqual([
            expect.objectContaining({ id: "e2", stepKey: "k2" }),
        ]);
        expect(await listRejectedWorkLabels(77)).toEqual([]);
    });

    it("al retirar el rechazado de esa serie avisa a la pantalla montada", async () => {
        pending.executions = [
            {
                id: "e1",
                sessionId: 77,
                stepKey: "k1",
                payload: { training_session_id: 77, step_key: "k1", exercise_id: 1 },
                ts: 1,
                retryCount: 1,
                rejected: true,
            },
        ];
        const listener = vi.fn();
        const unsubscribe = subscribePendingAthleteWorkChanged(listener);

        await dropPendingExecutionsForStep(77, "k1");

        expect(listener).toHaveBeenCalledTimes(1);
        unsubscribe();
    });

    it("al quitar el esfuerzo inválido la serie deja de estar rechazada", async () => {
        pending.executions = [
            {
                id: "e1",
                sessionId: 77,
                stepKey: "k1",
                payload: { training_session_id: 77, step_key: "k1", exercise_id: 1, rpe: 75 },
                ts: 1,
                retryCount: 1,
                rejected: true,
            },
        ];

        expect(await stripInvalidEffortFromPendingExecutions(77)).toBe(1);
        expect(pending.executions[0]?.rejected).toBe(false);
        expect(pending.executions[0]?.payload).toEqual(
            expect.objectContaining({ rpe: undefined })
        );
        expect(await listRejectedWorkLabels(77)).toEqual([]);
    });
});
