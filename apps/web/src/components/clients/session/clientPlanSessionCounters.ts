/**
 * clientPlanSessionCounters.ts — Recuento de sesiones del plan activo.
 * Contexto: el panel de Sesiones muestra el total y cuántas hay en cada estado.
 * Notas de mantenimiento: cuenta el estado que enseña la etiqueta de cada sesión; así la
 * casilla, el filtro y la etiqueta dicen lo mismo y las casillas suman el total.
 * @author Frontend Team
 * @since 2026-12-25
 */

import {
    resolveTrainingSessionStatus,
    type SessionPrescriptionLockInput,
    type TrainingSessionDisplayStatus,
} from "@nexia/shared";

export interface PlanSessionCounters extends Record<TrainingSessionDisplayStatus, number> {
    total: number;
}

export function countPlanSessions(
    sessions: readonly SessionPrescriptionLockInput[],
): PlanSessionCounters {
    const counters: PlanSessionCounters = {
        total: sessions.length,
        planned: 0,
        started: 0,
        completed: 0,
        skipped: 0,
        modified: 0,
        cancelled: 0,
        archived: 0,
    };
    for (const session of sessions) {
        counters[resolveTrainingSessionStatus(session)] += 1;
    }
    return counters;
}
