/**
 * useOfflineSessionLog.ts — Write-through IDB + flush on reconnect (F1 + F5).
 * 401 y 403 que no son el plazo paran el envío y no marcan la cola.
 * Pasa de 400: el aviso de rechazo tiene que releer la cola cuando un POST
 * online retira el pendiente; si no, la pantalla sigue bloqueando el cierre.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type {
    AthleteRunExecutionCreate,
    AthleteRunTimedResultCreate,
} from "../../types/athleteRunReference";
import type { SessionBlockExerciseUpdate } from "../../types/sessionProgramming";
import { countPendingForSession } from "../../offline/athleteSessionDb";
import {
    finishOnlineSession,
    flushPendingSessionSync,
    loadSessionSnapshot,
    persistSessionSnapshot,
    queueExecutionLog,
    queueExerciseLog,
    queueSessionComplete,
    queueTimedResultLog,
} from "../../offline/athleteSessionSync";
import {
    AthletePendingSyncError,
    discardUnsyncedWork,
    dropPendingExecutionsForStep,
    dropPendingLogsForBlock,
    dropPendingTimedResultsForStep,
    hasInvalidEffortInPendingExecutions,
    listRejectedWorkLabels,
    stripInvalidEffortFromPendingExecutions,
    subscribePendingAthleteWorkChanged,
} from "../../offline/athleteSessionPendingWork";
import type {
    AthleteFlatExercise,
    AthleteSessionSnapshot,
    AthleteSessionSyncAdapter,
    LocalSetExecution,
} from "../../offline/athleteSessionTypes";
import { AthleteSyncConflictError } from "../../offline/athleteSessionTypes";
import {
    AthleteSyncAuthError,
    AthleteSyncForbiddenError,
    AthleteSyncSessionClosedError,
    isAuthExpiredSyncError,
    isForbiddenKeepQueueSyncError,
    isSessionClosedSyncError,
} from "../../offline/athleteSessionSyncErrors";
import { setAthleteSyncNotice } from "../../offline/athleteSessionSyncNotice";
import { useOnlineStatus } from "./useOnlineStatus";

export interface UseOfflineSessionLogOptions {
    sessionId: number;
    clientId: number | null;
    sessionName: string;
    flatExercises: AthleteFlatExercise[];
    adapter: AthleteSessionSyncAdapter;
    onSynced?: (result: {
        syncedLogs: number;
        syncedExecutions: number;
        syncedTimedResults: number;
        syncedCompletes: number;
    }) => void;
    onConflict?: () => void;
}

export const REGISTRATION_WINDOW_SYNC_MESSAGE =
    "El plazo para registrar o editar esta sesión ha cerrado. Lo que estaba solo en el móvil se descartó y no está en el servidor.";

export interface UseOfflineSessionLogResult {
    isOnline: boolean;
    pendingCount: number;
    registrationSyncBlocked: boolean;
    syncRejected: boolean;
    canSendWithoutEffort: boolean;
    retrySync: () => Promise<void>;
    sendPendingWithoutEffort: () => Promise<void>;
    discardRejectedSync: () => Promise<void>;
    rejectedWorkLabels: string[];
    cachedSnapshot: AthleteSessionSnapshot | null;
    localExecutions: LocalSetExecution[];
    isUsingCache: boolean;
    logSet: (
        blockExerciseId: number,
        payload: SessionBlockExerciseUpdate
    ) => Promise<"synced" | "queued" | "offline">;
    logExecution: (
        payload: AthleteRunExecutionCreate
    ) => Promise<"synced" | "queued" | "offline">;
    logTimedResult: (
        payload: AthleteRunTimedResultCreate
    ) => Promise<"synced" | "queued" | "offline">;
    finishSession: () => Promise<"synced" | "queued" | "offline">;
    refreshPendingCount: () => Promise<void>;
}

export function useOfflineSessionLog(
    options: UseOfflineSessionLogOptions
): UseOfflineSessionLogResult {
    const {
        sessionId,
        clientId,
        sessionName,
        flatExercises,
        adapter,
        onSynced,
        onConflict,
    } = options;

    const isOnline = useOnlineStatus();
    const [pendingCount, setPendingCount] = useState(0);
    const [registrationSyncBlocked, setRegistrationSyncBlocked] = useState(false);
    const [syncRejected, setSyncRejected] = useState(false);
    const [canSendWithoutEffort, setCanSendWithoutEffort] = useState(false);
    const [rejectedWorkLabels, setRejectedWorkLabels] = useState<string[]>([]);
    const [cachedSnapshot, setCachedSnapshot] = useState<AthleteSessionSnapshot | null>(null);
    const flushingRef = useRef(false);
    // Los llamadores pasan adapter/callbacks nuevos en cada render; si `flush` dependiera de ellos,
    // el efecto de reconexion drenaria en cada render y un 5xx produciria una rafaga de POST.
    const adapterRef = useRef(adapter);
    const onSyncedRef = useRef(onSynced);
    const onConflictRef = useRef(onConflict);
    adapterRef.current = adapter;
    onSyncedRef.current = onSynced;
    onConflictRef.current = onConflict;

    const refreshPendingCount = useCallback(async () => {
        if (!sessionId) return;
        const count = await countPendingForSession(sessionId);
        setPendingCount(count);
        setCanSendWithoutEffort(await hasInvalidEffortInPendingExecutions(sessionId));
        const labels = await listRejectedWorkLabels(sessionId);
        setRejectedWorkLabels(labels);
        setSyncRejected(labels.length > 0);
    }, [sessionId]);

    const reloadSnapshot = useCallback(async () => {
        const snap = await loadSessionSnapshot(sessionId);
        setCachedSnapshot(snap);
        return snap;
    }, [sessionId]);

    useEffect(() => {
        let cancelled = false;
        reloadSnapshot().then((snap) => {
            if (cancelled || !snap) return;
            setCachedSnapshot(snap);
            if (snap.registrationWindowDiscarded) {
                setRegistrationSyncBlocked(true);
            }
        });
        refreshPendingCount();
        const unsubscribe = subscribePendingAthleteWorkChanged(() => {
            void refreshPendingCount();
        });
        return () => {
            cancelled = true;
            unsubscribe();
        };
    }, [reloadSnapshot, refreshPendingCount]);

    useEffect(() => {
        if (!clientId || flatExercises.length === 0) return;
        persistSessionSnapshot({
            sessionId,
            clientId,
            sessionName,
            flatExercises,
        }).then(() => reloadSnapshot());
    }, [sessionId, clientId, sessionName, flatExercises, reloadSnapshot]);

    const flush = useCallback(async () => {
        if (!isOnline || flushingRef.current) return;
        flushingRef.current = true;
        try {
            const result = await flushPendingSessionSync(sessionId, adapterRef.current);
            await refreshPendingCount();
            await reloadSnapshot();
            if (result.registrationWindowClosed) {
                setRegistrationSyncBlocked(true);
            }
            setSyncRejected((await listRejectedWorkLabels(sessionId)).length > 0);
            if (result.conflict) {
                onConflictRef.current?.();
                return;
            }
            if (
                result.syncedLogs > 0 ||
                result.syncedExecutions > 0 ||
                result.syncedTimedResults > 0 ||
                result.syncedCompletes > 0
            ) {
                onSyncedRef.current?.(result);
            }
            setAthleteSyncNotice(null);
        } catch (error) {
            if (error instanceof AthleteSyncAuthError) {
                setAthleteSyncNotice("auth");
                return;
            }
            if (error instanceof AthleteSyncSessionClosedError) {
                setAthleteSyncNotice("session_closed", [sessionId]);
                return;
            }
            if (error instanceof AthleteSyncForbiddenError) {
                setAthleteSyncNotice("forbidden");
                return;
            }
            throw error;
        } finally {
            flushingRef.current = false;
        }
    }, [isOnline, refreshPendingCount, reloadSnapshot, sessionId]);

    useEffect(() => {
        if (isOnline) {
            void flush().catch(() => undefined);
        }
    }, [isOnline, flush]);

    const trySyncOrQueue = useCallback(
        async (
            action: () => Promise<void>,
            queue: () => Promise<void>
        ): Promise<"synced" | "queued" | "offline"> => {
            if (!isOnline) {
                await queue();
                await refreshPendingCount();
                await reloadSnapshot();
                return "offline";
            }
            try {
                await action();
                return "synced";
            } catch (error) {
                if (error instanceof AthleteSyncConflictError) {
                    onConflict?.();
                    throw error;
                }
                if (isAuthExpiredSyncError(error) || error instanceof AthleteSyncAuthError) {
                    await queue();
                    await refreshPendingCount();
                    await reloadSnapshot();
                    setAthleteSyncNotice("auth");
                    throw error instanceof AthleteSyncAuthError
                        ? error
                        : new AthleteSyncAuthError();
                }
                if (
                    isSessionClosedSyncError(error) ||
                    error instanceof AthleteSyncSessionClosedError
                ) {
                    await queue();
                    await refreshPendingCount();
                    await reloadSnapshot();
                    setAthleteSyncNotice("session_closed", [sessionId]);
                    throw error instanceof AthleteSyncSessionClosedError
                        ? error
                        : new AthleteSyncSessionClosedError();
                }
                if (
                    isForbiddenKeepQueueSyncError(error) ||
                    error instanceof AthleteSyncForbiddenError
                ) {
                    await queue();
                    await refreshPendingCount();
                    await reloadSnapshot();
                    setAthleteSyncNotice("forbidden");
                    throw error instanceof AthleteSyncForbiddenError
                        ? error
                        : new AthleteSyncForbiddenError();
                }
                await queue();
                await refreshPendingCount();
                await reloadSnapshot();
                return "queued";
            }
        },
        [isOnline, onConflict, refreshPendingCount, reloadSnapshot]
    );

    const logSet = useCallback(
        async (blockExerciseId: number, payload: SessionBlockExerciseUpdate) => {
            const result = await trySyncOrQueue(
                () => adapter.updateExercise(blockExerciseId, payload),
                async () => {
                    await queueExerciseLog({ sessionId, blockExerciseId, payload });
                }
            );
            if (result === "synced") {
                await dropPendingLogsForBlock(sessionId, blockExerciseId);
                await refreshPendingCount();
            }
            return result;
        },
        [adapter, refreshPendingCount, sessionId, trySyncOrQueue]
    );

    const logExecution = useCallback(
        async (payload: AthleteRunExecutionCreate) => {
            const result = await trySyncOrQueue(
                () => adapter.postExecution(payload),
                async () => {
                    await queueExecutionLog({
                        sessionId,
                        stepKey: payload.step_key,
                        payload,
                    });
                }
            );
            if (result === "synced") {
                await dropPendingExecutionsForStep(sessionId, payload.step_key);
                await refreshPendingCount();
            }
            return result;
        },
        [adapter, refreshPendingCount, sessionId, trySyncOrQueue]
    );

    const logTimedResult = useCallback(
        async (payload: AthleteRunTimedResultCreate) => {
            const result = await trySyncOrQueue(
                () => adapter.postTimedResult(payload),
                async () => {
                    await queueTimedResultLog({
                        sessionId,
                        stepKey: payload.step_key,
                        payload,
                    });
                }
            );
            if (result === "synced") {
                await dropPendingTimedResultsForStep(sessionId, payload.step_key);
                await refreshPendingCount();
            }
            return result;
        },
        [adapter, refreshPendingCount, sessionId, trySyncOrQueue]
    );

    const finishSession = useCallback(async () => {
        if (!isOnline) {
            await queueSessionComplete(sessionId);
            await refreshPendingCount();
            return "offline";
        }

        try {
            await finishOnlineSession(sessionId, adapter);
            await refreshPendingCount();
            await reloadSnapshot();
            return "synced";
        } catch (error) {
            if (error instanceof AthleteSyncConflictError) {
                onConflict?.();
                throw error;
            }
            if (error instanceof AthletePendingSyncError) {
                await refreshPendingCount();
                throw error;
            }
            if (error instanceof AthleteSyncAuthError || isAuthExpiredSyncError(error)) {
                setAthleteSyncNotice("auth");
                throw error instanceof AthleteSyncAuthError ? error : new AthleteSyncAuthError();
            }
            if (
                error instanceof AthleteSyncSessionClosedError ||
                isSessionClosedSyncError(error)
            ) {
                setAthleteSyncNotice("session_closed", [sessionId]);
                throw error instanceof AthleteSyncSessionClosedError
                    ? error
                    : new AthleteSyncSessionClosedError();
            }
            if (
                error instanceof AthleteSyncForbiddenError ||
                isForbiddenKeepQueueSyncError(error)
            ) {
                setAthleteSyncNotice("forbidden");
                throw error instanceof AthleteSyncForbiddenError
                    ? error
                    : new AthleteSyncForbiddenError();
            }
            await queueSessionComplete(sessionId);
            await refreshPendingCount();
            return "queued";
        }
    }, [adapter, isOnline, onConflict, refreshPendingCount, reloadSnapshot, sessionId]);

    const retrySync = useCallback(async () => {
        await flush();
    }, [flush]);

    const sendPendingWithoutEffort = useCallback(async () => {
        await stripInvalidEffortFromPendingExecutions(sessionId);
        await flush();
    }, [flush, sessionId]);

    const discardRejectedSync = useCallback(async () => {
        await discardUnsyncedWork(sessionId);
        setSyncRejected(false);
        await reloadSnapshot();
        await flush();
        await refreshPendingCount();
    }, [flush, refreshPendingCount, reloadSnapshot, sessionId]);

    const isUsingCache =
        !isOnline && flatExercises.length === 0 && cachedSnapshot != null;

    const localExecutions = cachedSnapshot?.localExecutions ?? [];

    return {
        isOnline,
        pendingCount,
        registrationSyncBlocked,
        syncRejected,
        canSendWithoutEffort,
        retrySync,
        sendPendingWithoutEffort,
        discardRejectedSync,
        rejectedWorkLabels,
        cachedSnapshot,
        localExecutions,
        isUsingCache,
        logSet,
        logExecution,
        logTimedResult,
        finishSession,
        refreshPendingCount,
    };
}
