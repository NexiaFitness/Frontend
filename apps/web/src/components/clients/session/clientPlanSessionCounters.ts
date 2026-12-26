/**
 * clientPlanSessionCounters.ts — Recuento de sesiones del plan activo.
 * Contexto: el panel de Sesiones muestra total, hechas, pendientes y las que no cuadraban.
 * Notas de mantenimiento: skipped y modified cuentan; si no, el total no cierra.
 * @author Frontend Team
 * @since 2026-12-25
 */

import type { TrainingSession } from "@nexia/shared/types/trainingSessions";

export interface PlanSessionCounters {
    total: number;
    planned: number;
    completed: number;
    cancelled: number;
    skipped: number;
    modified: number;
}

export function countPlanSessions(
    sessions: readonly Pick<TrainingSession, "status">[],
): PlanSessionCounters {
    let planned = 0;
    let completed = 0;
    let cancelled = 0;
    let skipped = 0;
    let modified = 0;
    for (const session of sessions) {
        switch (session.status) {
            case "planned":
                planned += 1;
                break;
            case "completed":
                completed += 1;
                break;
            case "cancelled":
                cancelled += 1;
                break;
            case "skipped":
                skipped += 1;
                break;
            case "modified":
                modified += 1;
                break;
            default:
                break;
        }
    }
    return {
        total: sessions.length,
        planned,
        completed,
        cancelled,
        skipped,
        modified,
    };
}
