/**
 * useAthleteSessionLoads.ts — Cargas de la sesión completada + comparativa anterior.
 * Contexto: vista previa atleta. Lee el progreso de ESTA sesión, no el tracking del día.
 */

import { useMemo } from "react";
import { useGetAthleteRunProgressQuery } from "@nexia/shared/api/athleteApi";
import { useGetTrainingSessionsByClientQuery } from "@nexia/shared/api/trainingSessionsApi";
import { useExerciseNamesByIds } from "@nexia/shared/hooks/exercises";
import { useAthleteContext } from "@nexia/shared/hooks/athlete/useAthleteContext";
import { findPreviousCompletedSession } from "@nexia/shared/utils/athlete/athleteProgressUtils";
import {
    applySessionLoadComparison,
    buildSessionLoadsFromRunProgress,
} from "@nexia/shared/utils/athlete/athleteSessionLoadsFromProgress";

export function useAthleteSessionLoads(
    sessionId: number | null | undefined,
    sessionDate: string | null | undefined
) {
    const { clientId, isLoading: profileLoading } = useAthleteContext();
    const enabled = sessionId != null && sessionId > 0 && Boolean(sessionDate);

    const { data: sessions = [], isLoading: sessionsLoading } =
        useGetTrainingSessionsByClientQuery(clientId ?? 0, { skip: !clientId || !enabled });

    const previousSession = useMemo(() => {
        if (!sessionDate) return undefined;
        return findPreviousCompletedSession(sessions, sessionDate);
    }, [sessions, sessionDate]);

    const { data: progress, isLoading: progressLoading } = useGetAthleteRunProgressQuery(
        sessionId ?? 0,
        { skip: !enabled }
    );
    const { data: previousProgress, isLoading: previousProgressLoading } =
        useGetAthleteRunProgressQuery(previousSession?.id ?? 0, {
            skip: !enabled || previousSession?.id == null,
        });

    const exerciseIds = useMemo(() => {
        const ids = new Set<number>();
        for (const step of progress?.steps ?? []) {
            if (step.exercise_id != null) ids.add(step.exercise_id);
        }
        for (const step of previousProgress?.steps ?? []) {
            if (step.exercise_id != null) ids.add(step.exercise_id);
        }
        return [...ids];
    }, [progress?.steps, previousProgress?.steps]);

    const { namesById: exerciseNames, isLoading: exerciseNamesLoading } =
        useExerciseNamesByIds(exerciseIds);

    const loads = useMemo(() => {
        if (!enabled) return [];
        const current = buildSessionLoadsFromRunProgress(progress, exerciseNames);
        if (previousSession == null) return current;
        return applySessionLoadComparison(
            current,
            buildSessionLoadsFromRunProgress(previousProgress, exerciseNames)
        );
    }, [enabled, progress, previousProgress, previousSession, exerciseNames]);

    return {
        loads,
        previousSession,
        isLoading:
            profileLoading ||
            sessionsLoading ||
            progressLoading ||
            previousProgressLoading ||
            exerciseNamesLoading,
    };
}
