/**
 * athleteSessionSync.ts — Cola y snapshot offline de ejecución atleta (F1 + F5).
 * El drenaje y el cierre viven en athleteSessionFlush.ts.
 * @see docs/audits/portal-atleta/07_MOBILE_PWA_Y_OFFLINE.md §5
 */

import type { AthleteRunExecutionCreate, AthleteRunTimedResultCreate } from "../types/athleteRunReference";
import type { SessionBlockExerciseUpdate } from "../types/sessionProgramming";
import {
    addPendingComplete,
    addPendingExecution,
    addPendingExerciseNote,
    addPendingLog,
    addPendingTimedResult,
    getSessionSnapshot,
    isIndexedDbAvailable,
    saveSessionSnapshot,
} from "./athleteSessionDb";
import type {
    AthleteFlatExercise,
    AthleteSessionSnapshot,
    LocalSetExecution,
    PendingAthleteExerciseNoteLog,
    PendingExecutionLog,
    PendingExerciseLog,
    PendingTimedResultLog,
} from "./athleteSessionTypes";
import type { AthleteExerciseNoteUpsert } from "../utils/athlete/athleteExerciseNoteUtils";

const SNAPSHOT_TTL_MS = 24 * 60 * 60 * 1000;

export function createLogId(): string {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return `log-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function executionPayloadToLocal(
    payload: AthleteRunExecutionCreate,
    performedAt: number
): LocalSetExecution {
    return {
        step_key: payload.step_key,
        exercise_id: payload.exercise_id,
        weight_kg: payload.weight_kg ?? null,
        reps: payload.reps ?? null,
        rpe: payload.rpe ?? null,
        effort_character: payload.effort_character ?? null,
        effort_value: payload.effort_value ?? null,
        set_index: payload.set_index ?? null,
        round_index: payload.round_index ?? null,
        slot_label: payload.slot_label ?? null,
        group_kind: payload.group_kind ?? null,
        rounds_completed: payload.rounds_completed ?? null,
        total_seconds: payload.split_seconds ?? null,
        performed_at: performedAt,
    };
}

export function mergeLocalExecutions(
    current: readonly LocalSetExecution[] | undefined,
    next: LocalSetExecution
): LocalSetExecution[] {
    const without = (current ?? []).filter((row) => row.step_key !== next.step_key);
    return [...without, next].sort((a, b) => a.performed_at - b.performed_at);
}

export function isSnapshotExpired(snapshot: AthleteSessionSnapshot): boolean {
    return Date.now() - snapshot.savedAt > SNAPSHOT_TTL_MS;
}

export async function persistSessionSnapshot(input: {
    sessionId: number;
    clientId: number;
    sessionName: string;
    flatExercises: AthleteFlatExercise[];
    localExecutions?: LocalSetExecution[];
}): Promise<void> {
    if (!isIndexedDbAvailable()) return;
    const existing = await getSessionSnapshot(input.sessionId);
    const structureSource = input.flatExercises.some(
        (exercise) => (exercise.sessionBlockId ?? 0) < 0
    )
        ? "legacy"
        : "blocks";
    await saveSessionSnapshot({
        ...input,
        localExecutions: input.localExecutions ?? existing?.localExecutions ?? [],
        registrationWindowDiscarded: existing?.registrationWindowDiscarded,
        structureSource,
        savedAt: Date.now(),
    });
}

export async function appendLocalExecutionToSnapshot(
    sessionId: number,
    execution: LocalSetExecution
): Promise<void> {
    if (!isIndexedDbAvailable()) return;
    const snapshot = await getSessionSnapshot(sessionId);
    if (!snapshot) return;
    await saveSessionSnapshot({
        ...snapshot,
        localExecutions: mergeLocalExecutions(snapshot.localExecutions, execution),
        savedAt: Date.now(),
    });
}

export async function loadSessionSnapshot(
    sessionId: number
): Promise<AthleteSessionSnapshot | null> {
    if (!isIndexedDbAvailable()) return null;
    const snapshot = await getSessionSnapshot(sessionId);
    if (!snapshot || isSnapshotExpired(snapshot)) {
        return null;
    }
    return snapshot;
}

export async function queueExerciseLog(input: {
    sessionId: number;
    blockExerciseId: number;
    payload: SessionBlockExerciseUpdate;
}): Promise<PendingExerciseLog> {
    const entry: PendingExerciseLog = {
        id: createLogId(),
        sessionId: input.sessionId,
        blockExerciseId: input.blockExerciseId,
        payload: input.payload,
        ts: Date.now(),
        retryCount: 0,
    };
    if (isIndexedDbAvailable()) {
        await addPendingLog(entry);
    }
    return entry;
}

/** Normaliza payload execution para cola offline (SIG-06: conserva suggestion_snapshot). */
export function prepareOfflineExecutionPayload(
    payload: AthleteRunExecutionCreate
): AthleteRunExecutionCreate {
    return { ...payload, source: payload.source ?? "offline_sync" };
}

export async function queueExecutionLog(input: {
    sessionId: number;
    stepKey: string;
    payload: AthleteRunExecutionCreate;
}): Promise<PendingExecutionLog> {
    const ts = Date.now();
    const entry: PendingExecutionLog = {
        id: createLogId(),
        sessionId: input.sessionId,
        stepKey: input.stepKey,
        payload: prepareOfflineExecutionPayload(input.payload),
        ts,
        retryCount: 0,
    };
    if (isIndexedDbAvailable()) {
        await addPendingExecution(entry);
        await appendLocalExecutionToSnapshot(
            input.sessionId,
            executionPayloadToLocal(entry.payload, ts)
        );
    }
    return entry;
}

export async function queueExerciseNoteLog(input: {
    sessionId: number;
    blockExerciseId: number;
    payload: AthleteExerciseNoteUpsert;
}): Promise<PendingAthleteExerciseNoteLog> {
    const entry: PendingAthleteExerciseNoteLog = {
        id: createLogId(),
        sessionId: input.sessionId,
        blockExerciseId: input.blockExerciseId,
        athleteNote: input.payload.athlete_note,
        ts: Date.now(),
        retryCount: 0,
    };
    if (isIndexedDbAvailable()) {
        await addPendingExerciseNote(entry);
    }
    return entry;
}

export async function queueTimedResultLog(input: {
    sessionId: number;
    stepKey: string;
    payload: AthleteRunTimedResultCreate;
}): Promise<PendingTimedResultLog> {
    const entry: PendingTimedResultLog = {
        id: createLogId(),
        sessionId: input.sessionId,
        stepKey: input.stepKey,
        payload: input.payload,
        ts: Date.now(),
        retryCount: 0,
    };
    if (isIndexedDbAvailable()) {
        await addPendingTimedResult(entry);
    }
    return entry;
}

export async function queueSessionComplete(sessionId: number): Promise<void> {
    if (!isIndexedDbAvailable()) return;
    await addPendingComplete({ sessionId, ts: Date.now() });
}

export {
    AthleteSyncAuthError,
    AthleteSyncForbiddenError,
    AthleteSyncSessionClosedError,
    athleteSyncStopMessage,
    isRegistrationWindowClosedSyncError,
    isTransientSyncError,
} from "./athleteSessionSyncErrors";

export {
    finishOnlineSession,
    flushPendingSessionSync,
} from "./athleteSessionFlush";
export type { FinishOnlineSessionResult, FlushResult } from "./athleteSessionFlush";

export { flushAllPendingAthleteSessions } from "./athleteSessionPortalFlush";
export type { PortalFlushResult } from "./athleteSessionPortalFlush";

export {
    AthletePendingSyncError,
    ATHLETE_PENDING_SYNC_MESSAGE,
    countUnsyncedWork,
    discardClosedSessionPendingWork,
    discardUnsyncedWork,
    stripInvalidEffortFromPendingExecutions,
} from "./athleteSessionPendingWork";

export { isIndexedDbAvailable };
