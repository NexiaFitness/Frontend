/**
 * athleteSessionLoadsFromProgress.ts — Cargas de UNA sesión a partir de su progreso.
 * Contexto: la vista previa completada no puede usar progress_tracking por fecha:
 * esa tabla es cliente + ejercicio + día, y mezcla dos sesiones del mismo día.
 * Notas: la carga mostrada es la serie de mayor peso; las reps son las de esa serie
 * (empate: más repeticiones), igual que progress_tracking_sync. Si no hay pasos
 * registered, se usan actual_weight / actual_reps de esa misma sesión.
 *
 * @author Frontend Team
 * @since v10.4.1
 */

import type { AthleteRunProgress } from "../../types/athleteRunProgress";
import type { SessionStructureView } from "../../sessionProgramming/sessionBlockView";
import type { SessionLoadRow } from "./athleteProgressUtils";

interface BestSet {
    maxWeight: number | null;
    maxReps: number | null;
}

function exerciseLabel(
    exerciseId: number,
    exerciseNames: ReadonlyMap<number, string>
): string {
    return exerciseNames.get(exerciseId)?.trim() || `Ejercicio #${exerciseId}`;
}

function parseReps(value: string | number | null | undefined): number | null {
    if (value == null) return null;
    if (typeof value === "number") return value > 0 ? value : null;
    const match = /\d+/.exec(value.trim());
    if (!match) return null;
    const parsed = Number(match[0]);
    return parsed > 0 ? parsed : null;
}

function considerSet(current: BestSet, weight: number | null, reps: number | null): BestSet {
    if (weight == null || weight <= 0) {
        if (current.maxWeight == null && reps != null && reps > 0) {
            if (current.maxReps == null || reps > current.maxReps) {
                return { maxWeight: null, maxReps: reps };
            }
        }
        return current;
    }
    if (current.maxWeight == null || weight > current.maxWeight) {
        return { maxWeight: weight, maxReps: reps != null && reps > 0 ? reps : null };
    }
    if (weight === current.maxWeight && reps != null && reps > 0) {
        if (current.maxReps == null || reps > current.maxReps) {
            return { maxWeight: weight, maxReps: reps };
        }
    }
    return current;
}

function rowsFromBestSets(
    byExercise: Map<number, BestSet>,
    exerciseNames: ReadonlyMap<number, string>
): SessionLoadRow[] {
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

/** Serie de mayor peso por ejercicio registrado en el progreso de la sesión. */
export function buildSessionLoadsFromRunProgress(
    progress: AthleteRunProgress | undefined,
    exerciseNames: ReadonlyMap<number, string>
): SessionLoadRow[] {
    if (progress == null) return [];

    const byExercise = new Map<number, BestSet>();

    for (const step of progress.steps) {
        if (step.status !== "registered" || step.exercise_id == null) continue;
        const current = byExercise.get(step.exercise_id) ?? {
            maxWeight: null,
            maxReps: null,
        };
        byExercise.set(
            step.exercise_id,
            considerSet(current, step.weight_kg ?? null, step.reps ?? null)
        );
    }

    return rowsFromBestSets(byExercise, exerciseNames);
}

/** Cargas desde actual_* de la estructura de ESTA sesión. */
export function buildSessionLoadsFromStructureView(
    view: SessionStructureView | undefined,
    exerciseNames: ReadonlyMap<number, string>
): SessionLoadRow[] {
    if (view == null) return [];

    const byExercise = new Map<number, BestSet>();
    const names = new Map(exerciseNames);

    for (const block of view.blocks) {
        for (const group of block.groups) {
            for (const slot of group.slots) {
                if (!names.has(slot.exerciseId) && slot.exerciseName.trim()) {
                    names.set(slot.exerciseId, slot.exerciseName);
                }
                const current = byExercise.get(slot.exerciseId) ?? {
                    maxWeight: null,
                    maxReps: null,
                };
                let next = current;
                for (const set of slot.sets) {
                    next = considerSet(
                        next,
                        set.actualWeight,
                        parseReps(set.actualReps)
                    );
                }
                if (next.maxWeight != null || next.maxReps != null) {
                    byExercise.set(slot.exerciseId, next);
                }
            }
        }
    }

    return rowsFromBestSets(byExercise, names);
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
