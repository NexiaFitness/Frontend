/**
 * useTemplateSessionMuscles.ts — Pide el volumen del catálogo y suma las series de la plantilla.
 */

import { useMemo } from "react";
import { useGetExerciseVolumeByIdsQuery } from "@nexia/shared/hooks/exercises";
import type { TrainingBlockType } from "@nexia/shared/types/sessionProgramming";
import { countTemplateSessionMuscles } from "@nexia/shared/training/templateSessionMuscles";
import type { ConstructorRow } from "@/components/sessionProgramming/constructorTypes";
import { aggregateConstructorRowsForSessionLoadDraft } from "@/pages/sessionProgramming/aggregateConstructorForSessionLoadDraft";

export function useTemplateSessionMuscles(
    rows: ConstructorRow[],
    blockTypes: readonly TrainingBlockType[],
) {
    const lines = useMemo(() => {
        const warmupIds = new Set(
            blockTypes.filter((type) => type.block_role === "warmup").map((type) => type.id),
        );
        return aggregateConstructorRowsForSessionLoadDraft(rows).map((line) => ({
            exerciseId: line.exercise_id,
            plannedSets: line.planned_sets ?? 0,
            warmup: line.block_type_id != null && warmupIds.has(line.block_type_id),
        }));
    }, [rows, blockTypes]);
    const ids = useMemo(
        () => [...new Set(lines.map((line) => line.exerciseId))],
        [lines],
    );
    const { data, isLoading, isError } = useGetExerciseVolumeByIdsQuery(ids, {
        skip: ids.length === 0,
    });
    const muscleRows = useMemo(() => {
        const volumeById = new Map(
            (data?.exercises ?? []).map((row) => [row.exercise_id, row]),
        );
        return countTemplateSessionMuscles(lines, volumeById);
    }, [data?.exercises, lines]);

    return {
        rows: muscleRows,
        isLoading: ids.length > 0 && isLoading,
        isError,
    };
}
