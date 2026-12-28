/**
 * Lectura de esfuerzo desde GET progress (B-23) — effort_value + escala, no solo rpe legacy.
 */

import type { AthleteRunProgressStep } from "../../types/athleteRunProgress";

/** Valor numérico que el atleta registró (RIR, RPE o legacy unlabeled en rpe). */
export function readLoggedEffortValue(
    saved?: AthleteRunProgressStep | null
): number | null {
    if (!saved) return null;
    if (saved.effort_value != null && Number.isFinite(saved.effort_value)) {
        return saved.effort_value;
    }
    if (saved.rpe != null && Number.isFinite(saved.rpe)) {
        return saved.rpe;
    }
    return null;
}