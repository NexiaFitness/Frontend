/**
 * sessionExerciseSetView.ts — Una serie de la vista de solo lectura.
 *
 * Contexto: sessionBlockView ya pasa de 600 líneas y no puede crecer.
 * El esfuerzo hecho lleva escala y procedencia, no solo el número.
 */

import type { EffortCharacter } from "../types/sessionProgramming";

export interface SessionExerciseSetView {
    /** Etiqueta a mostrar (S1, R1, MAIN, DROP 1, V1, etc.). */
    label: string;
    /** Índice 1-based dentro del slot. */
    index: number;
    plannedReps: string | null;
    plannedWeight: number | null;
    plannedDuration: number | null;
    plannedRest: number | null;
    effortCharacter: EffortCharacter | null;
    effortValue: number | null;
    actualReps: string | null;
    actualWeight: number | null;
    actualEffortValue: number | null;
    actualEffortCharacter?: string | null;
    actualEffortSource?: string | null;
    /** Series ya registradas en backend para la fila origen. */
    rowLoggedSets: number;
    /** ID de la fila origen `session_block_exercises`. */
    sourceLineId: number;
}
