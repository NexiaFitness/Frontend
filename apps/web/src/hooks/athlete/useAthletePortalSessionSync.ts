/**
 * useAthletePortalSessionSync.ts — Emisor único de la cola offline del portal atleta.
 * Contexto: arranca con el shell y al recuperar la red, aunque la sesión no esté abierta.
 * El run y la vista previa siguen drenando la sesión visible; el candado evita el doble envío.
 * Si el envío falla con la red puesta, reintenta a los 15 s y al volver a la pestaña.
 * En legacy el id del registro agregado es de SessionExercise, no de SessionBlockExercise.
 */

import { useCallback, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import {
    useUpdateSessionExerciseMutation,
    useUpdateTrainingSessionMutation,
} from "@nexia/shared/api/trainingSessionsApi";
import {
    sessionProgrammingApi,
    useUpdateSessionBlockExerciseMutation,
} from "@nexia/shared/api/sessionProgrammingApi";
import {
    flushAllPendingAthleteSessions,
    loadSessionSnapshot,
} from "@nexia/shared/offline/athleteSessionSync";
import { listSessionIdsWithPendingWork } from "@nexia/shared/offline/athleteSessionDb";
import { AthleteSyncAuthError } from "@nexia/shared/offline/athleteSessionSyncErrors";
import { setAthleteSyncNotice } from "@nexia/shared/offline/athleteSessionSyncNotice";
import { useOnlineStatus } from "@nexia/shared/hooks/offline/useOnlineStatus";
import { useAthleteContext } from "@nexia/shared/hooks/athlete/useAthleteContext";
import type { AthleteSessionSyncAdapter } from "@nexia/shared/offline/athleteSessionTypes";
import type { SessionBlockExerciseUpdate } from "@nexia/shared/types/sessionProgramming";
import type { AppDispatch } from "@nexia/shared/store";
import {
    useAthleteDropPendingExecutionPoster,
    useAthleteDropPendingNotePoster,
    useAthleteDropPendingTimedPoster,
} from "@/hooks/athlete/useAthleteDropPendingPosters";

const PORTAL_SYNC_RETRY_MS = 15_000;

export function useAthletePortalSessionSync(enabled: boolean): void {
    const isOnline = useOnlineStatus();
    const dispatch = useDispatch<AppDispatch>();
    const { clientId } = useAthleteContext();
    const [updateSession] = useUpdateTrainingSessionMutation();
    const [updateBlockExercise] = useUpdateSessionBlockExerciseMutation();
    const [updateSessionExercise] = useUpdateSessionExerciseMutation();
    const postExecution = useAthleteDropPendingExecutionPoster();
    const postTimedResult = useAthleteDropPendingTimedPoster();
    const putExerciseNote = useAthleteDropPendingNotePoster();
    const flushingRef = useRef(false);
    const retryTimerRef = useRef<number | null>(null);
    const flushAllRef = useRef<() => Promise<void>>(async () => undefined);

    const adapterRef = useRef<AthleteSessionSyncAdapter | null>(null);
    adapterRef.current = {
        updateExercise: async (
            blockExerciseId: number,
            data: SessionBlockExerciseUpdate,
            sessionId?: number
        ) => {
            const snapshot = sessionId != null ? await loadSessionSnapshot(sessionId) : null;
            let legacy =
                snapshot?.structureSource === "legacy" ||
                snapshot?.flatExercises.some((exercise) => (exercise.sessionBlockId ?? 0) < 0) ===
                    true;
            if (!legacy && snapshot?.structureSource !== "blocks" && sessionId != null) {
                const blocks = await dispatch(
                    sessionProgrammingApi.endpoints.getSessionBlocks.initiate(sessionId)
                ).unwrap();
                legacy = blocks.length === 0;
            }
            if (legacy) {
                await updateSessionExercise({
                    id: blockExerciseId,
                    clientId: clientId ?? undefined,
                    data: {
                        actual_weight: data.actual_weight,
                        actual_reps: data.actual_reps,
                        actual_sets: data.actual_sets,
                    },
                }).unwrap();
                return;
            }
            await updateBlockExercise({ id: blockExerciseId, data }).unwrap();
        },
        completeSession: async (sessionId: number) => {
            await updateSession({ id: sessionId, body: { status: "completed" } }).unwrap();
        },
        postExecution: async (payload) => {
            await postExecution(payload).unwrap();
        },
        postTimedResult: async (payload) => {
            await postTimedResult(payload).unwrap();
        },
        putExerciseNote: async (payload) => {
            await putExerciseNote(payload).unwrap();
        },
    };

    const clearRetry = useCallback(() => {
        if (retryTimerRef.current != null) {
            window.clearTimeout(retryTimerRef.current);
            retryTimerRef.current = null;
        }
    }, []);

    const scheduleRetry = useCallback(() => {
        clearRetry();
        retryTimerRef.current = window.setTimeout(() => {
            retryTimerRef.current = null;
            void flushAllRef.current();
        }, PORTAL_SYNC_RETRY_MS);
    }, [clearRetry]);

    const flushAll = useCallback(async () => {
        if (!enabled || !isOnline || flushingRef.current || !adapterRef.current) return;
        flushingRef.current = true;
        try {
            const result = await flushAllPendingAthleteSessions(adapterRef.current);
            if (result.closedSessionIds.length > 0) {
                setAthleteSyncNotice("session_closed", result.closedSessionIds);
            } else if (result.forbidden) {
                setAthleteSyncNotice("forbidden");
            } else {
                setAthleteSyncNotice(null);
            }
            const remaining = await listSessionIdsWithPendingWork();
            const retryable = remaining.filter((id) => !result.closedSessionIds.includes(id));
            if (retryable.length > 0) {
                scheduleRetry();
            } else {
                clearRetry();
            }
        } catch (error) {
            if (error instanceof AthleteSyncAuthError) {
                setAthleteSyncNotice("auth");
                clearRetry();
                return;
            }
            scheduleRetry();
        } finally {
            flushingRef.current = false;
        }
    }, [clearRetry, enabled, isOnline, scheduleRetry]);

    flushAllRef.current = flushAll;

    useEffect(() => {
        if (enabled && isOnline) {
            void flushAll();
        } else {
            clearRetry();
        }
        return () => {
            clearRetry();
        };
    }, [clearRetry, enabled, isOnline, flushAll]);

    useEffect(() => {
        if (!enabled) return;
        const onVisible = () => {
            if (document.visibilityState === "visible" && isOnline) {
                void flushAll();
            }
        };
        document.addEventListener("visibilitychange", onVisible);
        return () => {
            document.removeEventListener("visibilitychange", onVisible);
        };
    }, [enabled, flushAll, isOnline]);
}
