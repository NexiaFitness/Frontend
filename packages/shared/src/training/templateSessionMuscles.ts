/**
 * templateSessionMuscles.ts — Series por músculo de una sesión de plantilla.
 *
 * Contexto: la plantilla aún no tiene cliente, así que no hay objetivo semanal.
 * Cada línea aporta sus series por el multiplicador del catálogo. El calentamiento no cuenta.
 */

import { normalizeSetVolume } from "./volumeDisplay";
import type { ExerciseVolumeOut } from "../types/exerciseCatalogRead";

export interface TemplateSessionMuscleLine {
    exerciseId: number;
    plannedSets: number;
    warmup: boolean;
}

export interface TemplateSessionMuscleRow {
    muscleGroupId: number;
    name: string;
    sets: number;
}

export function countTemplateSessionMuscles(
    lines: readonly TemplateSessionMuscleLine[],
    volumeByExerciseId: ReadonlyMap<number, ExerciseVolumeOut>
): TemplateSessionMuscleRow[] {
    const totals = new Map<number, TemplateSessionMuscleRow>();
    for (const line of lines) {
        if (line.warmup || line.plannedSets <= 0) continue;
        const volume = volumeByExerciseId.get(line.exerciseId);
        if (!volume) continue;
        for (const group of volume.groups) {
            const previous = totals.get(group.muscle_group_id);
            const sets = normalizeSetVolume(
                (previous?.sets ?? 0) + line.plannedSets * group.multiplier
            );
            totals.set(group.muscle_group_id, {
                muscleGroupId: group.muscle_group_id,
                name: group.name,
                sets,
            });
        }
    }
    return [...totals.values()]
        .filter((row) => row.sets > 0)
        .sort((a, b) => a.name.localeCompare(b.name, "es") || a.muscleGroupId - b.muscleGroupId);
}
