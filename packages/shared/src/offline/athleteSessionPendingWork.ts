/**
 * athleteSessionPendingWork.ts — Trabajo local que el servidor aún no aceptó.
 * Contexto: el cierre de sesión no puede declarar hecho lo que sigue en el móvil.
 * Notas: pendingCompletes no cuenta como trabajo; es la intención de cerrar.
 * Un ítem `rejected` es el que el servidor devolvió 4xx. El resto de la cola
 * puede seguir pendiente de enviar y no se descarta con él.
 * Tras retirar o corregir un pendiente, avisa a la pantalla montada para
 * que el aviso de rechazo no se quede con el estado anterior.
 */

const pendingWorkListeners = new Set<() => void>();

export function subscribePendingAthleteWorkChanged(listener: () => void): () => void {
    pendingWorkListeners.add(listener);
    return () => {
        pendingWorkListeners.delete(listener);
    };
}

function notifyPendingAthleteWorkChanged(): void {
    pendingWorkListeners.forEach((listener) => listener());
}

import {
    addPendingExecution,
    addPendingExerciseNote,
    addPendingLog,
    addPendingTimedResult,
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
import type {
    AthleteSessionSnapshot,
    PendingAthleteExerciseNoteLog,
    PendingExecutionLog,
    PendingExerciseLog,
    PendingTimedResultLog,
} from "./athleteSessionTypes";

export const ATHLETE_PENDING_SYNC_MESSAGE =
    "El servidor no aceptó un registro guardado en el móvil. Puedes corregirlo, reintentarlo o descartarlo sabiendo que se pierde.";

export const ATHLETE_PENDING_TO_SEND_MESSAGE =
    "Hay registros pendientes de enviar. Se sincronizarán al recuperar la red.";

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
            rejected: false,
            payload: { ...row.payload, rpe: undefined },
        });
        stripped += 1;
    }
    if (stripped > 0) notifyPendingAthleteWorkChanged();
    return stripped;
}

/** Un POST online de esa serie deja de necesitar la copia local, también si estaba rechazada. */
export async function dropPendingExecutionsForStep(
    sessionId: number,
    stepKey: string
): Promise<void> {
    if (!isIndexedDbAvailable()) return;
    const rows = await getPendingExecutions(sessionId);
    for (const row of rows) {
        if (row.stepKey === stepKey) await removePendingExecution(row.id);
    }
    notifyPendingAthleteWorkChanged();
}

export async function dropPendingTimedResultsForStep(
    sessionId: number,
    stepKey: string
): Promise<void> {
    if (!isIndexedDbAvailable()) return;
    const rows = await getPendingTimedResults(sessionId);
    for (const row of rows) {
        if (row.stepKey === stepKey) await removePendingTimedResult(row.id);
    }
    notifyPendingAthleteWorkChanged();
}

export async function dropPendingExerciseNotesForBlock(
    sessionId: number,
    blockExerciseId: number
): Promise<void> {
    if (!isIndexedDbAvailable()) return;
    const rows = await getPendingExerciseNotes(sessionId);
    for (const row of rows) {
        if (row.blockExerciseId === blockExerciseId) await removePendingExerciseNote(row.id);
    }
    notifyPendingAthleteWorkChanged();
}

export async function dropPendingLogsForBlock(
    sessionId: number,
    blockExerciseId: number
): Promise<void> {
    if (!isIndexedDbAvailable()) return;
    const rows = await getPendingLogs(sessionId);
    for (const row of rows) {
        if (row.blockExerciseId === blockExerciseId) await removePendingLog(row.id);
    }
    notifyPendingAthleteWorkChanged();
}

export async function markPendingExecutionRejected(
    log: PendingExecutionLog
): Promise<void> {
    if (!isIndexedDbAvailable()) return;
    await addPendingExecution({
        ...log,
        rejected: true,
        retryCount: log.retryCount + 1,
    });
}

export async function markPendingTimedResultRejected(
    log: PendingTimedResultLog
): Promise<void> {
    if (!isIndexedDbAvailable()) return;
    await addPendingTimedResult({
        ...log,
        rejected: true,
        retryCount: log.retryCount + 1,
    });
}

export async function markPendingExerciseNoteRejected(
    log: PendingAthleteExerciseNoteLog
): Promise<void> {
    if (!isIndexedDbAvailable()) return;
    await addPendingExerciseNote({
        ...log,
        rejected: true,
        retryCount: log.retryCount + 1,
    });
}

export async function markPendingLogRejected(log: PendingExerciseLog): Promise<void> {
    if (!isIndexedDbAvailable()) return;
    await addPendingLog({
        ...log,
        rejected: true,
        retryCount: log.retryCount + 1,
    });
}

function executionRejectLabel(
    row: PendingExecutionLog,
    snapshot: AthleteSessionSnapshot | null
): string {
    const flat = snapshot?.flatExercises.find((item) => item.stepKey === row.stepKey);
    const name = flat?.name ?? "Serie";
    const setIndex = row.payload.set_index ?? flat?.setIndex;
    return setIndex != null ? `${name} · serie ${setIndex}` : name;
}

function timedRejectLabel(
    row: PendingTimedResultLog,
    snapshot: AthleteSessionSnapshot | null
): string {
    const flat = snapshot?.flatExercises.find((item) => item.stepKey === row.stepKey);
    return flat?.name ? `${flat.name} · bloque por tiempo` : "Resultado por tiempo";
}

function noteRejectLabel(
    row: PendingAthleteExerciseNoteLog,
    snapshot: AthleteSessionSnapshot | null
): string {
    const flat = snapshot?.flatExercises.find(
        (item) => item.blockExerciseId === row.blockExerciseId
    );
    return flat?.name ? `Nota de ${flat.name}` : "Nota del ejercicio";
}

function logRejectLabel(
    row: PendingExerciseLog,
    snapshot: AthleteSessionSnapshot | null
): string {
    const flat = snapshot?.flatExercises.find(
        (item) => item.blockExerciseId === row.blockExerciseId
    );
    return flat?.name ? `Registro manual de ${flat.name}` : "Registro manual";
}

/** Nombres de lo que el servidor rechazó, para el aviso de descarte. */
export async function listRejectedWorkLabels(sessionId: number): Promise<string[]> {
    if (!isIndexedDbAvailable()) return [];
    const snapshot = await getSessionSnapshot(sessionId);
    const executions = (await getPendingExecutions(sessionId)).filter((row) => row.rejected);
    const timed = (await getPendingTimedResults(sessionId)).filter((row) => row.rejected);
    const notes = (await getPendingExerciseNotes(sessionId)).filter((row) => row.rejected);
    const logs = (await getPendingLogs(sessionId)).filter((row) => row.rejected);
    return [
        ...executions.map((row) => executionRejectLabel(row, snapshot)),
        ...timed.map((row) => timedRejectLabel(row, snapshot)),
        ...notes.map((row) => noteRejectLabel(row, snapshot)),
        ...logs.map((row) => logRejectLabel(row, snapshot)),
    ];
}

/** Descarta solo lo rechazado. Lo válido pendiente de enviar se queda en el móvil.
 * También anula el cierre en cola: descartar no puede completar la sesión.
 */
export async function discardUnsyncedWork(sessionId: number): Promise<number> {
    if (!isIndexedDbAvailable()) return 0;
    const logs = (await getPendingLogs(sessionId)).filter((row) => row.rejected);
    const executions = (await getPendingExecutions(sessionId)).filter((row) => row.rejected);
    const timed = (await getPendingTimedResults(sessionId)).filter((row) => row.rejected);
    const notes = (await getPendingExerciseNotes(sessionId)).filter((row) => row.rejected);
    const discarded = logs.length + executions.length + timed.length + notes.length;
    if (discarded === 0) return 0;

    const discardedStepKeys = new Set(executions.map((row) => row.stepKey));
    for (const row of executions) await removePendingExecution(row.id);
    for (const row of timed) await removePendingTimedResult(row.id);
    for (const row of notes) await removePendingExerciseNote(row.id);
    for (const row of logs) await removePendingLog(row.id);
    await removePendingComplete(sessionId);
    const remainingStepKeys = new Set(
        (await getPendingExecutions(sessionId)).map((row) => row.stepKey)
    );
    const snapshot = await getSessionSnapshot(sessionId);
    if (snapshot && discardedStepKeys.size > 0) {
        await saveSessionSnapshot({
            ...snapshot,
            localExecutions: (snapshot.localExecutions ?? []).filter(
                (row) =>
                    !discardedStepKeys.has(row.step_key) ||
                    remainingStepKeys.has(row.step_key)
            ),
            savedAt: Date.now(),
        });
    }
    return discarded;
}

/** Quita toda la cola de una sesión cerrada. Solo tras aviso y confirmación del atleta. */
export async function discardClosedSessionPendingWork(sessionId: number): Promise<number> {
    if (!isIndexedDbAvailable()) return 0;
    const logs = await getPendingLogs(sessionId);
    const executions = await getPendingExecutions(sessionId);
    const timed = await getPendingTimedResults(sessionId);
    const notes = await getPendingExerciseNotes(sessionId);
    const discarded = logs.length + executions.length + timed.length + notes.length;
    for (const row of executions) await removePendingExecution(row.id);
    for (const row of timed) await removePendingTimedResult(row.id);
    for (const row of notes) await removePendingExerciseNote(row.id);
    for (const row of logs) await removePendingLog(row.id);
    await removePendingComplete(sessionId);
    notifyPendingAthleteWorkChanged();
    return discarded;
}
