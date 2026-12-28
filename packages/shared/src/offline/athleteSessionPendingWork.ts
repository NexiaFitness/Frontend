/**
 * athleteSessionPendingWork.ts — Trabajo local que el servidor aún no aceptó.
 * Contexto: el cierre de sesión no puede declarar hecho lo que sigue en el móvil.
 * Notas: pendingCompletes no cuenta como trabajo; es la intención de cerrar.
 */

import {
    addPendingExecution,
    getPendingExecutions,
    getPendingExerciseNotes,
    getPendingLogs,
    getPendingTimedResults,
    getSessionSnapshot,
    isIndexedDbAvailable,
    removePendingComplete,
    removePendingExecution,
    removePendingExerciseNote,
    removePendingLog,
    removePendingTimedResult,
    saveSessionSnapshot,
} from "./athleteSessionDb";

export const ATHLETE_PENDING_SYNC_MESSAGE =
    "El servidor no aceptó un registro guardado en el móvil. Puedes corregirlo, reintentarlo o descartarlo sabiendo que se pierde.";

export class AthletePendingSyncError extends Error {
    readonly remaining: number;

    constructor(remaining: number, message = ATHLETE_PENDING_SYNC_MESSAGE) {
        super(message);
        this.name = "AthletePendingSyncError";
        this.remaining = remaining;
    }
}

export async function countUnsyncedWork(sessionId: number): Promise<number> {
    if (!isIndexedDbAvailable()) return 0;
    const logs = await getPendingLogs(sessionId);
    const executions = await getPendingExecutions(sessionId);
    const timed = await getPendingTimedResults(sessionId);
    const notes = await getPendingExerciseNotes(sessionId);
    return logs.length + executions.length + timed.length + notes.length;
}

/** El 403 tira la cola; el aviso tiene que sobrevivir al redirect de /run. */
export async function markRegistrationWindowDiscarded(
    sessionId: number,
    stepKey?: string
): Promise<void> {
    if (!isIndexedDbAvailable()) return;
    const snapshot = await getSessionSnapshot(sessionId);
    if (!snapshot) return;
    await saveSessionSnapshot({
        ...snapshot,
        registrationWindowDiscarded: true,
        localExecutions: stepKey
            ? (snapshot.localExecutions ?? []).filter((row) => row.step_key !== stepKey)
            : snapshot.localExecutions,
        savedAt: Date.now(),
    });
}

export function isEffortOutOfRpeRange(rpe: number | null | undefined): boolean {
    if (rpe == null) return false;
    return !Number.isFinite(rpe) || rpe < 1 || rpe > 10;
}

export async function hasInvalidEffortInPendingExecutions(
    sessionId: number
): Promise<boolean> {
    if (!isIndexedDbAvailable()) return false;
    const executions = await getPendingExecutions(sessionId);
    return executions.some((row) => isEffortOutOfRpeRange(row.payload.rpe ?? null));
}

/** Quita solo el esfuerzo inválido; peso y repeticiones se quedan. */
export async function stripInvalidEffortFromPendingExecutions(
    sessionId: number
): Promise<number> {
    if (!isIndexedDbAvailable()) return 0;
    const executions = await getPendingExecutions(sessionId);
    let stripped = 0;
    for (const row of executions) {
        if (!isEffortOutOfRpeRange(row.payload.rpe ?? null)) continue;
        await addPendingExecution({
            ...row,
            payload: { ...row.payload, rpe: undefined },
        });
        stripped += 1;
    }
    return stripped;
}

/** Descarta series, tiempos, notas y registro manual pendientes de esta sesión.
 * También anula el cierre en cola: descartar no puede completar la sesión sin esas series.
 */
export async function discardUnsyncedWork(sessionId: number): Promise<number> {
    if (!isIndexedDbAvailable()) return 0;
    const logs = await getPendingLogs(sessionId);
    const executions = await getPendingExecutions(sessionId);
    const timed = await getPendingTimedResults(sessionId);
    const notes = await getPendingExerciseNotes(sessionId);
    const discardedStepKeys = new Set(executions.map((row) => row.stepKey));
    for (const row of executions) await removePendingExecution(row.id);
    for (const row of timed) await removePendingTimedResult(row.id);
    for (const row of notes) await removePendingExerciseNote(row.id);
    for (const row of logs) await removePendingLog(row.id);
    await removePendingComplete(sessionId);
    const snapshot = await getSessionSnapshot(sessionId);
    if (snapshot && discardedStepKeys.size > 0) {
        await saveSessionSnapshot({
            ...snapshot,
            localExecutions: (snapshot.localExecutions ?? []).filter(
                (row) => !discardedStepKeys.has(row.step_key)
            ),
            savedAt: Date.now(),
        });
    }
    return logs.length + executions.length + timed.length + notes.length;
}
