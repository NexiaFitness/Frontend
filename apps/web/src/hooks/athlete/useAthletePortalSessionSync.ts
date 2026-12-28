/**
 * useAthletePortalSessionSync.ts — Emisor único de la cola offline del portal atleta.
 * Contexto: arranca con el shell y al recuperar la red, aunque la sesión no esté abierta.
 * El run y la vista previa siguen drenando la sesión visible; el candado evita el doble envío.
 */

import { useCallback, useEffect, useRef } from "react";
import { useUpdateTrainingSessionMutation } from "@nexia/shared/api/trainingSessionsApi";
import { useUpdateSessionBlockExerciseMutation } from "@nexia/shared/api/sessionProgrammingApi";
import { flushAllPendingAthleteSessions } from "@nexia/shared/offline/athleteSessionSync";
import {
    AthleteSyncAuthError,
    AthleteSyncForbiddenError,
} from "@nexia/shared/offline/athleteSessionSyncErrors";
import { setAthleteSyncNotice } from "@nexia/shared/offline/athleteSessionSyncNotice";
import { useOnlineStatus } from "@nexia/shared/hooks/offline/useOnlineStatus";
import type { AthleteSessionSyncAdapter } from "@nexia/shared/offline/athleteSessionTypes";
import type { SessionBlockExerciseUpdate } from "@nexia/shared/types/sessionProgramming";
import {
    useAthleteDropPendingExecutionPoster,
    useAthleteDropPendingNotePoster,
    useAthleteDropPendingTimedPoster,
} from "@/hooks/athlete/useAthleteDropPendingPosters";

export function useAthletePortalSessionSync(enabled: boolean): void {
    const isOnline = useOnlineStatus();
    const [updateSession] = useUpdateTrainingSessionMutation();
    const [updateBlockExercise] = useUpdateSessionBlockExerciseMutation();
    const postExecution = useAthleteDropPendingExecutionPoster();
    const postTimedResult = useAthleteDropPendingTimedPoster();
    const putExerciseNote = useAthleteDropPendingNotePoster();
    const flushingRef = useRef(false);

    const adapterRef = useRef<AthleteSessionSyncAdapter | null>(null);
    adapterRef.current = {
        updateExercise: async (blockExerciseId: number, data: SessionBlockExerciseUpdate) => {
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

    const flushAll = useCallback(async () => {
        if (!enabled || !isOnline || flushingRef.current || !adapterRef.current) return;
        flushingRef.current = true;
        try {
            await flushAllPendingAthleteSessions(adapterRef.current);
            setAthleteSyncNotice(null);
        } catch (error) {
            if (error instanceof AthleteSyncAuthError) {
                setAthleteSyncNotice("auth");
                return;
            }
            if (error instanceof AthleteSyncForbiddenError) {
                setAthleteSyncNotice("forbidden");
                return;
            }
        } finally {
            flushingRef.current = false;
        }
    }, [enabled, isOnline]);

    useEffect(() => {
        if (enabled && isOnline) {
            void flushAll();
        }
    }, [enabled, isOnline, flushAll]);
}
