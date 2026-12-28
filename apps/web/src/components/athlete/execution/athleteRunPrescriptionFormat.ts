/**
 * athleteRunPrescriptionFormat.ts — Cabecera y fila de prescripción del run.
 * Extraído de athleteRunPresentation para no hacer crecer un archivo ya sobre el límite.
 */

import type { AthleteFlatExercise } from "@nexia/shared/offline";
import {
    formatPrescribedEffortHeader,
    formatPrescribedEffortLabel,
    parsePrescribedEffortFromPlannedLabel,
} from "@nexia/shared/utils/athlete/athleteRunPrescribedEffort";
import { formatRunSetLabel } from "./athleteRunPresentation";

function appendRepsAndDuration(
    parts: string[],
    exercise: AthleteFlatExercise
): void {
    const repsMatch = exercise.plannedLabel.match(/([\d][\d-]*)\s*reps?/i);
    if (repsMatch) {
        parts.push(`${repsMatch[1]} repeticiones`);
    } else if (exercise.defaultReps > 0) {
        parts.push(`${exercise.defaultReps} repeticiones`);
    }
    const durationMatch = exercise.plannedLabel.match(/(\d+)s/);
    if (durationMatch) {
        parts.push(`${durationMatch[1]} segundos`);
    }
}

/** Prescripción compacta para fila slot (sin repetir serie). */
export function formatRunPrescriptionCompact(exercise: AthleteFlatExercise): string {
    const parts: string[] = [];
    appendRepsAndDuration(parts, exercise);
    const effort = parsePrescribedEffortFromPlannedLabel(exercise.plannedLabel);
    const effortLabel = formatPrescribedEffortLabel(effort.character, effort.value);
    if (effortLabel) parts.push(effortLabel);
    return parts.join(" · ") || exercise.plannedLabel;
}

/** Prescripción legible bajo el nombre del ejercicio. */
export function formatRunPrescriptionLine(exercise: AthleteFlatExercise): string {
    const parts: string[] = [formatRunSetLabel(exercise.setLabel)];
    appendRepsAndDuration(parts, exercise);
    const effort = parsePrescribedEffortFromPlannedLabel(exercise.plannedLabel);
    const effortLabel = formatPrescribedEffortHeader(effort.character, effort.value);
    if (effortLabel) parts.push(effortLabel);
    return parts.join(" · ");
}
