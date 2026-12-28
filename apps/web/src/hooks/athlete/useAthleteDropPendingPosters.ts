/**
 * useAthleteDropPendingPosters.ts — POST/PUT online que retiran la copia local de esa serie.
 * Contexto: el run y el registro manual guardan con red sin pasar por la cola; si esa serie
 * estaba rechazada, el cierre seguía bloqueado y Reintentar podía pisar el dato corregido.
 */

import { useCallback } from "react";
import {
    usePostAthleteRunExecutionMutation,
    usePostAthleteRunTimedResultMutation,
    usePutAthleteExerciseNoteMutation,
} from "@nexia/shared/api/athleteApi";
import {
    dropPendingExecutionsForStep,
    dropPendingExerciseNotesForBlock,
    dropPendingTimedResultsForStep,
} from "@nexia/shared/offline/athleteSessionPendingWork";
import type {
    AthleteRunExecutionCreate,
    AthleteRunTimedResultCreate,
} from "@nexia/shared/types/athleteRunReference";
import type { AthleteExerciseNoteUpsert } from "@nexia/shared/utils/athlete/athleteExerciseNoteUtils";

type UnwrapPoster<T> = (payload: T) => { unwrap: () => Promise<unknown> };

export function useAthleteDropPendingExecutionPoster(
    sessionId: number
): UnwrapPoster<AthleteRunExecutionCreate> {
    const [post] = usePostAthleteRunExecutionMutation();
    return useCallback(
        (payload: AthleteRunExecutionCreate) => ({
            unwrap: async () => {
                const result = await post(payload).unwrap();
                await dropPendingExecutionsForStep(sessionId, payload.step_key);
                return result;
            },
        }),
        [post, sessionId]
    );
}

export function useAthleteDropPendingTimedPoster(
    sessionId: number
): UnwrapPoster<AthleteRunTimedResultCreate> {
    const [post] = usePostAthleteRunTimedResultMutation();
    return useCallback(
        (payload: AthleteRunTimedResultCreate) => ({
            unwrap: async () => {
                const result = await post(payload).unwrap();
                await dropPendingTimedResultsForStep(sessionId, payload.step_key);
                return result;
            },
        }),
        [post, sessionId]
    );
}

export function useAthleteDropPendingNotePoster(
    sessionId: number
): UnwrapPoster<AthleteExerciseNoteUpsert> {
    const [put] = usePutAthleteExerciseNoteMutation();
    return useCallback(
        (payload: AthleteExerciseNoteUpsert) => ({
            unwrap: async () => {
                const result = await put(payload).unwrap();
                await dropPendingExerciseNotesForBlock(sessionId, payload.block_exercise_id);
                return result;
            },
        }),
        [put, sessionId]
    );
}
