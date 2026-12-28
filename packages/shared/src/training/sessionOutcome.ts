/**
 * sessionOutcome.ts — Qué se hizo de una sesión y cuánto costó, en dos frases.
 *
 * Contexto: revisión de sesión del entrenador (D-RS-8). «Registrado: 0,8» mezclaba el plan con
 * lo hecho y no lo entendía nadie.
 * Notas de mantenimiento: la columna «Hecho» ya dice qué fila es. El volumen se lee «3 de 3
 * series» y la intensidad «Esfuerzo 6 de 10», como el dibujo aprobado. El esfuerzo solo es el
 * que dijo el atleta. Sin dato se dice «Sin dato»; nunca se rellena con `actual_intensity`.
 *
 * @author Frontend Team
 * @since 13.1.0
 */

import type { SessionExecutionSummary } from "../types/trainerSetExecutions";
import { formatPostSessionCompletionUnitsLabel } from "../utils/athlete/postSessionCompletionUnitsLabel";

export interface SessionOutcomeCopy {
    completed: string;
    effort: string;
}

type OutcomeSource = Pick<
    SessionExecutionSummary,
    | "session_status"
    | "has_athlete_records"
    | "completed_units"
    | "planned_units"
    | "completion_units_label"
    | "reported_effort"
>;

/** null si la sesión está sin empezar: todavía no hay nada que contar. */
export function resolveSessionOutcome(summary: OutcomeSource | undefined): SessionOutcomeCopy | null {
    if (!summary) return null;
    if (summary.session_status !== "completed" && !summary.has_athlete_records) return null;
    const { completed_units: done, planned_units: planned, reported_effort: effort } = summary;
    const units = formatPostSessionCompletionUnitsLabel(summary.completion_units_label);
    return {
        completed: planned ? `${done ?? 0} de ${planned} ${units}` : "Sin dato",
        effort:
            effort == null
                ? "Sin dato"
                : `Esfuerzo ${effort.toLocaleString("es-ES", { maximumFractionDigits: 1 })} de 10`,
    };
}
