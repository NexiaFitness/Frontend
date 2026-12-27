/**
 * useAthleteSessionLoads.ts — Cargas de la sesión completada + comparativa anterior.
 * Contexto: vista previa atleta. Lee el progreso de ESTA sesión, no el tracking del día.
 * Notas: si el progreso no tiene series registered, usa actual_* de la estructura.
 */

import { useMemo } from "react";
import { useGetAthleteRunProgressQuery } from "@nexia/shared/api/athleteApi";
import { useGetTrainingSessionsByClientQuery } from "@nexia/shared/api/trainingSessionsApi";
import { useExerciseNamesByIds } from "@nexia/shared/hooks/exercises";
import { useAthleteContext } from "@nexia/shared/hooks/athlete/useAthleteContext";
import { useSessionStructureView } from "@nexia/shared/hooks/sessionProgramming";
import { findPreviousCompletedSession } from "@nexia/shared/utils/athlete/athleteProgressUtils";
import {
    applySessionLoadComparison,
    buildSessionLoadsFromRunProgress,
    buildSessionLoadsFromStructureView,
} from "@nexia/shared/utils/athlete/athleteSessionLoadsFromProgress";

function loadsForSession(
    progress: Parameters<typeof buildSessionLoadsFromRunProgress>[0],
    view: Parameters<typeof buildSessionLoadsFromStructureView>[0],
    exerciseNames: ReadonlyMap<number, string>
) {
    const fromProgress = buildSessionLoadsFromRunProgress(progress, exerciseNames);
    if (fromProgress.length > 0) return fromProgress;
    return buildSessionLoadsFromStructureView(view, exerciseNames);
}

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

    const { view, isLoading: structureLoading } = useSessionStructureView(
        enabled ? sessionId : null
    );
    const { view: previousView, isLoading: previousStructureLoading } =
        useSessionStructureView(
            enabled && previousSession?.id != null ? previousSession.id : null
        );

    const exerciseIds = useMemo(() => {
        const ids = new Set<number>();
        for (const step of progress?.steps ?? []) {
            if (step.exercise_id != null) ids.add(step.exercise_id);
        }
        for (const step of previousProgress?.steps ?? []) {
            if (step.exercise_id != null) ids.add(step.exercise_id);
        }
        for (const block of view.blocks) {
            for (const group of block.groups) {
                for (const slot of group.slots) ids.add(slot.exerciseId);
            }
        }
        for (const block of previousView.blocks) {
            for (const group of block.groups) {
                for (const slot of group.slots) ids.add(slot.exerciseId);
            }
        }
        return [...ids];
    }, [progress?.steps, previousProgress?.steps, view.blocks, previousView.blocks]);

    const { namesById: exerciseNames, isLoading: exerciseNamesLoading } =
        useExerciseNamesByIds(exerciseIds);

    const loads = useMemo(() => {
        if (!enabled) return [];
        const current = loadsForSession(progress, view, exerciseNames);
        if (previousSession == null) return current;
        return applySessionLoadComparison(
            current,
            loadsForSession(previousProgress, previousView, exerciseNames)
        );
    }, [
        enabled,
        progress,
        previousProgress,
        previousSession,
        exerciseNames,
        view,
        previousView,
    ]);

    return {
        loads,
        previousSession,
        isLoading:
            profileLoading ||
            sessionsLoading ||
            progressLoading ||
            previousProgressLoading ||
            structureLoading ||
            previousStructureLoading ||
            exerciseNamesLoading,
    };
}
