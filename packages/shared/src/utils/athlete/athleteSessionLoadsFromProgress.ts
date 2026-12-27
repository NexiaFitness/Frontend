/**
 * athleteSessionLoadsFromProgress.ts — Cargas de UNA sesión a partir de su progreso.
 * Contexto: la vista previa completada no puede usar progress_tracking por fecha:
 * esa tabla es cliente + ejercicio + día, y mezcla dos sesiones del mismo día.
 * Notas: solo pasos `registered` con exercise_id. El máximo es de esa sesión.
 *
 * @author Frontend Team
 * @since v10.4.1
 */

import type { AthleteRunProgress } from "../../types/athleteRunProgress";
import type { SessionLoadRow } from "./athleteProgressUtils";

function exerciseLabel(
    exerciseId: number,
    exerciseNames: ReadonlyMap<number, string>
): string {
    return exerciseNames.get(exerciseId)?.trim() || `Ejercicio #${exerciseId}`;
}

/** Máximo de peso y reps por ejercicio registrado en el progreso de la sesión. */
export function buildSessionLoadsFromRunProgress(
    progress: AthleteRunProgress | undefined,
    exerciseNames: ReadonlyMap<number, string>
): SessionLoadRow[] {
    if (progress == null) return [];

    const byExercise = new Map<number, { maxWeight: number | null; maxReps: number | null }>();

    for (const step of progress.steps) {
        if (step.status !== "registered" || step.exercise_id == null) continue;

        const current = byExercise.get(step.exercise_id) ?? {
            maxWeight: null,
            maxReps: null,
        };
        const weight = step.weight_kg;
        const reps = step.reps;
        if (weight != null && weight > 0 && (current.maxWeight == null || weight > current.maxWeight)) {
            current.maxWeight = weight;
        }
        if (reps != null && reps > 0 && (current.maxReps == null || reps > current.maxReps)) {
            current.maxReps = reps;
        }
        byExercise.set(step.exercise_id, current);
    }

    return [...byExercise.entries()]
        .map(([exerciseId, values]) => ({
            exerciseId,
            exerciseName: exerciseLabel(exerciseId, exerciseNames),
            maxWeight: values.maxWeight,
            maxReps: values.maxReps,
            previousWeight: null,
            weightDelta: null,
        }))
        .sort((a, b) => a.exerciseName.localeCompare(b.exerciseName));
}

/** Delta de peso frente a la sesión anterior, mismo exercise_id. */
export function applySessionLoadComparison(
    current: SessionLoadRow[],
    previous: SessionLoadRow[]
): SessionLoadRow[] {
    const previousByExercise = new Map(previous.map((row) => [row.exerciseId, row]));

    return current.map((row) => {
        const prev = previousByExercise.get(row.exerciseId);
        const previousWeight =
            prev?.maxWeight != null && prev.maxWeight > 0 ? prev.maxWeight : null;
        let weightDelta: number | null = null;
        if (row.maxWeight != null && row.maxWeight > 0 && previousWeight != null) {
            weightDelta = Math.round((row.maxWeight - previousWeight) * 10) / 10;
        }
        return { ...row, previousWeight, weightDelta };
    });
}
