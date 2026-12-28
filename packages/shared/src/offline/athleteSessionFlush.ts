/**
 * athleteSessionFlush.ts — Drenaje de la cola offline y cierre online.
 * Contexto: sale de athleteSessionSync.ts para no pasar de 600 líneas.
 * Pasa de 400: el drenaje recorre series, tiempos, notas, registros y el cierre
 * en un solo flujo; partirlo por tipo duplicaría el tratamiento de 401/403/409.
 * 401 y 403 que no son el plazo paran el envío y no marcan la cola como rechazada.
 * Una sesión cancelada o saltada también conserva la cola y no se trata como plazo.
 */

import {
    clearSessionOfflineData,
    getPendingCompletes,
    getPendingExecutions,
    getPendingExerciseNotes,
    getPendingLogs,
    getPendingTimedResults,
    isIndexedDbAvailable,
    removePendingComplete,
    removePendingExecution,
    removePendingExerciseNote,
    removePendingLog,
    removePendingTimedResult,
} from "./athleteSessionDb";
import type { AthleteSessionSyncAdapter } from "./athleteSessionTypes";
import { AthleteSyncConflictError } from "./athleteSessionTypes";
import {
    AthleteSyncAuthError,
    AthleteSyncForbiddenError,
    AthleteSyncSessionClosedError,
    isAuthExpiredSyncError,
    isConflictSyncError,
    isForbiddenKeepQueueSyncError,
    isRegistrationWindowClosedSyncError,
    isSessionClosedSyncError,
    isTransientSyncError,
} from "./athleteSessionSyncErrors";
import {
    dedupePendingExecutions,
    dedupePendingExerciseNotes,
    dedupePendingLogs,
    dedupePendingTimedResults,
    pruneSupersededExecutions,
    pruneSupersededExerciseNotes,
    pruneSupersededLogs,
    pruneSupersededTimedResults,
} from "./athleteSessionQueueDedupe";
import { getSessionSyncPlatform } from "./sessionSyncPlatform";
import {
    AthletePendingSyncError,
    countUnsyncedWork,
    markPendingExecutionRejected,
    markPendingExerciseNoteRejected,
    markPendingLogRejected,
    markPendingTimedResultRejected,
    markRegistrationWindowDiscarded,
    ATHLETE_PENDING_SYNC_MESSAGE,
    ATHLETE_PENDING_TO_SEND_MESSAGE,
    listRejectedWorkLabels,
} from "./athleteSessionPendingWork";

function isConflictError(error: unknown): boolean {
    if (error instanceof AthleteSyncConflictError) return true;
    return isConflictSyncError(error);
}

function wrapAdapterError(error: unknown): never {
    if (isConflictError(error)) {
        throw new AthleteSyncConflictError();
    }
    if (isAuthExpiredSyncError(error)) {
        throw new AthleteSyncAuthError();
    }
    if (isSessionClosedSyncError(error)) {
        throw new AthleteSyncSessionClosedError();
    }
    if (isForbiddenKeepQueueSyncError(error)) {
        throw new AthleteSyncForbiddenError();
    }
    throw error;
}

async function settleFlushItemError(
    error: unknown,
    onWindowClosed: () => Promise<void>,
    onRejected: () => Promise<void>
): Promise<"continue" | "conflict"> {
    if (isRegistrationWindowClosedSyncError(error)) {
        await onWindowClosed();
        return "continue";
    }
    if (isConflictError(error)) return "conflict";
    if (isAuthExpiredSyncError(error)) throw new AthleteSyncAuthError();
    if (isSessionClosedSyncError(error)) throw new AthleteSyncSessionClosedError();
    if (isForbiddenKeepQueueSyncError(error)) throw new AthleteSyncForbiddenError();
    if (!isTransientSyncError(error)) {
        await onRejected();
        return "continue";
    }
    throw error;
}

export interface FlushResult {
    syncedLogs: number;
    syncedExecutions: number;
    syncedTimedResults: number;
    syncedExerciseNotes: number;
    syncedCompletes: number;
    conflict: boolean;
    registrationWindowClosed: boolean;
    blocked: boolean;
}

async function withSessionSyncLock<T>(
    sessionId: number,
    run: () => Promise<T>
): Promise<T> {
    return getSessionSyncPlatform().withSessionSyncLock(sessionId, run);
}

export async function flushPendingSessionSync(
    sessionId: number,
    adapter: AthleteSessionSyncAdapter
): Promise<FlushResult> {
    return withSessionSyncLock(sessionId, () => flushPendingSessionSyncUnlocked(sessionId, adapter));
}

async function flushPendingSessionSyncUnlocked(
    sessionId: number,
    adapter: AthleteSessionSyncAdapter
): Promise<FlushResult> {
    if (!isIndexedDbAvailable()) {
        return {
            syncedLogs: 0,
            syncedExecutions: 0,
            syncedTimedResults: 0,
            syncedExerciseNotes: 0,
            syncedCompletes: 0,
            conflict: false,
            registrationWindowClosed: false,
            blocked: false,
        };
    }

    await pruneSupersededExecutions(sessionId);
    await pruneSupersededTimedResults(sessionId);
    await pruneSupersededExerciseNotes(sessionId);
    await pruneSupersededLogs(sessionId);

    let conflict = false;
    let registrationWindowClosed = false;
    let syncedExecutions = 0;
    let syncedTimedResults = 0;
    let syncedExerciseNotes = 0;

    const executions = dedupePendingExecutions(await getPendingExecutions(sessionId));
    for (const log of executions) {
        if (log.rejected) continue;
        try {
            await adapter.postExecution(log.payload);
            await removePendingExecution(log.id);
            syncedExecutions += 1;
        } catch (error) {
            const settled = await settleFlushItemError(
                error,
                async () => {
                    await removePendingExecution(log.id);
                    await markRegistrationWindowDiscarded(sessionId, log.stepKey);
                    registrationWindowClosed = true;
                },
                async () => {
                    await markPendingExecutionRejected(log);
                }
            );
            if (settled === "conflict") {
                conflict = true;
                break;
            }
        }
    }

    if (conflict) {
        return {
            syncedLogs: 0,
            syncedExecutions,
            syncedTimedResults: 0,
            syncedExerciseNotes: 0,
            syncedCompletes: 0,
            conflict: true,
            registrationWindowClosed,
            blocked: false,
        };
    }

    const timedResults = dedupePendingTimedResults(await getPendingTimedResults(sessionId));
    for (const log of timedResults) {
        if (log.rejected) continue;
        try {
            await adapter.postTimedResult(log.payload);
            await removePendingTimedResult(log.id);
            syncedTimedResults += 1;
        } catch (error) {
            const settled = await settleFlushItemError(
                error,
                async () => {
                    await removePendingTimedResult(log.id);
                    await markRegistrationWindowDiscarded(sessionId, log.stepKey);
                    registrationWindowClosed = true;
                },
                async () => {
                    await markPendingTimedResultRejected(log);
                }
            );
            if (settled === "conflict") {
                conflict = true;
                break;
            }
        }
    }

    if (conflict) {
        return {
            syncedLogs: 0,
            syncedExecutions,
            syncedTimedResults,
            syncedExerciseNotes: 0,
            syncedCompletes: 0,
            conflict: true,
            registrationWindowClosed,
            blocked: false,
        };
    }

    const exerciseNotes = dedupePendingExerciseNotes(await getPendingExerciseNotes(sessionId));
    for (const log of exerciseNotes) {
        if (log.rejected) continue;
        try {
            await adapter.putExerciseNote({
                training_session_id: log.sessionId,
                block_exercise_id: log.blockExerciseId,
                athlete_note: log.athleteNote,
            });
            await removePendingExerciseNote(log.id);
            syncedExerciseNotes += 1;
        } catch (error) {
            const settled = await settleFlushItemError(
                error,
                async () => {
                    await removePendingExerciseNote(log.id);
                    await markRegistrationWindowDiscarded(sessionId);
                    registrationWindowClosed = true;
                },
                async () => {
                    await markPendingExerciseNoteRejected(log);
                }
            );
            if (settled === "conflict") {
                conflict = true;
                break;
            }
        }
    }

    if (conflict) {
        return {
            syncedLogs: 0,
            syncedExecutions,
            syncedTimedResults,
            syncedExerciseNotes,
            syncedCompletes: 0,
            conflict: true,
            registrationWindowClosed,
            blocked: false,
        };
    }

    const logs = dedupePendingLogs(await getPendingLogs(sessionId));
    let syncedLogs = 0;
    for (const log of logs) {
        if (log.rejected) continue;
        try {
            await adapter.updateExercise(log.blockExerciseId, log.payload, sessionId);
            await removePendingLog(log.id);
            syncedLogs += 1;
        } catch (error) {
            const settled = await settleFlushItemError(
                error,
                async () => {
                    await removePendingLog(log.id);
                    await markRegistrationWindowDiscarded(sessionId);
                    registrationWindowClosed = true;
                },
                async () => {
                    await markPendingLogRejected(log);
                }
            );
            if (settled === "conflict") {
                conflict = true;
                break;
            }
        }
    }

    if (conflict) {
        return {
            syncedLogs,
            syncedExecutions,
            syncedTimedResults,
            syncedExerciseNotes,
            syncedCompletes: 0,
            conflict: true,
            registrationWindowClosed,
            blocked: false,
        };
    }

    const remainingWork = await countUnsyncedWork(sessionId);
    if (remainingWork > 0) {
        return {
            syncedLogs,
            syncedExecutions,
            syncedTimedResults,
            syncedExerciseNotes,
            syncedCompletes: 0,
            conflict: false,
            registrationWindowClosed,
            blocked: true,
        };
    }

    const completes = (await getPendingCompletes()).filter((c) => c.sessionId === sessionId);
    let syncedCompletes = 0;
    for (const entry of completes) {
        try {
            await adapter.completeSession(entry.sessionId);
            await removePendingComplete(entry.sessionId);
            syncedCompletes += 1;
        } catch (error) {
            if (isRegistrationWindowClosedSyncError(error)) {
                await removePendingComplete(entry.sessionId);
                await markRegistrationWindowDiscarded(sessionId);
                registrationWindowClosed = true;
                continue;
            }
            wrapAdapterError(error);
        }
    }

    if (
        syncedLogs > 0 ||
        syncedExecutions > 0 ||
        syncedTimedResults > 0 ||
        syncedExerciseNotes > 0 ||
        syncedCompletes > 0
    ) {
        const remainingLogs = await getPendingLogs(sessionId);
        const remainingExecutions = await getPendingExecutions(sessionId);
        const remainingTimed = await getPendingTimedResults(sessionId);
        const remainingNotes = await getPendingExerciseNotes(sessionId);
        const remainingCompletes = (await getPendingCompletes()).filter(
            (c) => c.sessionId === sessionId
        );
        if (
            remainingLogs.length === 0 &&
            remainingExecutions.length === 0 &&
            remainingTimed.length === 0 &&
            remainingNotes.length === 0 &&
            remainingCompletes.length === 0
        ) {
            await clearSessionOfflineData(sessionId);
        }
    }

    return {
        syncedLogs,
        syncedExecutions,
        syncedTimedResults,
        syncedExerciseNotes,
        syncedCompletes,
        conflict: false,
        registrationWindowClosed,
        blocked: false,
    };
}

export interface FinishOnlineSessionResult {
    alreadyCompleted: boolean;
}

export async function finishOnlineSession(
    sessionId: number,
    adapter: AthleteSessionSyncAdapter
): Promise<FinishOnlineSessionResult> {
    const flushResult = await flushPendingSessionSync(sessionId, adapter);

    if (flushResult.conflict) {
        throw new AthleteSyncConflictError();
    }

    if (flushResult.syncedCompletes > 0) {
        return { alreadyCompleted: true };
    }

    const remaining = await countUnsyncedWork(sessionId);
    if (flushResult.blocked || remaining > 0) {
        const rejected = (await listRejectedWorkLabels(sessionId)).length > 0;
        throw new AthletePendingSyncError(
            remaining,
            rejected ? ATHLETE_PENDING_SYNC_MESSAGE : ATHLETE_PENDING_TO_SEND_MESSAGE
        );
    }

    await adapter.completeSession(sessionId);
    return { alreadyCompleted: false };
}
