/**
 * G26 — Deriva estructura semanal ↔ sesiones de programa planificadas/futuras.
 * No marca completadas/canceladas ni fechas pasadas.
 */

import type { WeeklyStructureWeek } from "../types/weeklyStructure";
import { getBlockCalendarWeekOrdinal } from "../utils/calendarWeekForBlock";

const PLANNED_STATUSES = new Set(["planned", "modified", "in_progress"]);

export const STRUCTURE_DRIFT_WARNING_COPY =
    "La semana tipo del bloque no tiene entreno esos días. Cambia la fecha de las sesiones o añade el día a la semana tipo.";

export const SESSION_OUTSIDE_PHASE_COPY =
    "Esta sesión no pertenece a ningún bloque del plan en esta fecha. Se puede entrenar igual; revisa la planificación si esperabas un bloque.";

export function isProgramSessionStatusEligibleForStructureDrift(
    status: string | null | undefined,
): boolean {
    return status != null && PLANNED_STATUSES.has(status);
}

function parseLocalDate(iso: string): Date | null {
    const [y, m, d] = iso.split("-").map(Number);
    if ([y, m, d].some((n) => Number.isNaN(n))) return null;
    const dt = new Date(y, m - 1, d);
    if (Number.isNaN(dt.getTime())) return null;
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    return dt;
}

function isoDayOfWeek(dateISO: string): number | null {
    const dt = parseLocalDate(dateISO);
    if (!dt) return null;
    const jsDay = dt.getDay();
    return jsDay === 0 ? 7 : jsDay;
}

/** True si la estructura semanal define al menos un patrón para esa fecha dentro del bloque. */
export function hasTrainingPatternsOnDate(
    dateISO: string,
    blockStartDate: string,
    weeklyStructureWeeks: WeeklyStructureWeek[],
): boolean {
    const dayOfWeek = isoDayOfWeek(dateISO);
    if (dayOfWeek == null) return false;
    const weekOrdinal = getBlockCalendarWeekOrdinal(dateISO, blockStartDate);
    const week = weeklyStructureWeeks.find((w) => w.week_ordinal === weekOrdinal);
    const day = week?.days.find((d) => d.day_of_week === dayOfWeek);
    return (day?.patterns.length ?? 0) > 0;
}

/** Un bloque sin semana tipo no tiene de qué desviarse. */
export function hasConfiguredTrainingDays(weeklyStructureWeeks: WeeklyStructureWeek[]): boolean {
    return weeklyStructureWeeks.some((week) => week.days.some((day) => day.patterns.length > 0));
}

export interface StructureDriftSessionInput {
    id: number;
    session_date: string | null;
    status: string | null;
    period_block_id: number | null;
}

export function listStructureDriftPlannedSessionIds(
    sessions: StructureDriftSessionInput[],
    block: { id: number; start_date: string; end_date: string },
    weeklyStructureWeeks: WeeklyStructureWeek[],
    todayYmd: string,
): number[] {
    if (!hasConfiguredTrainingDays(weeklyStructureWeeks)) return [];
    const ids: number[] = [];
    for (const session of sessions) {
        const date = session.session_date;
        if (!date || date < todayYmd) continue;
        if (date < block.start_date || date > block.end_date) continue;
        if (!isProgramSessionStatusEligibleForStructureDrift(session.status)) continue;
        if (
            session.period_block_id != null &&
            session.period_block_id !== block.id
        ) {
            continue;
        }
        if (
            hasTrainingPatternsOnDate(date, block.start_date, weeklyStructureWeeks)
        ) {
            continue;
        }
        ids.push(session.id);
    }
    return ids;
}

export function buildStructureDriftToastMessage(driftSessionIds: readonly number[]): string | null {
    if (driftSessionIds.length === 0) return null;
    if (driftSessionIds.length === 1) {
        return `${STRUCTURE_DRIFT_WARNING_COPY} (1 sesión planificada afectada).`;
    }
    return `${STRUCTURE_DRIFT_WARNING_COPY} (${driftSessionIds.length} sesiones planificadas afectadas).`;
}

export interface StructureDriftSessionSummary {
    id: number;
    session_date: string;
    session_name: string | null;
}

/** Sesiones planificadas futuras del bloque que ya no alinean con la estructura semanal vigente. */
export function buildStructureDriftSessionSummaries(
    sessions: StructureDriftSessionInput[],
    block: { id: number; start_date: string; end_date: string },
    weeklyStructureWeeks: WeeklyStructureWeek[],
    todayYmd: string,
): StructureDriftSessionSummary[] {
    const driftIds = listStructureDriftPlannedSessionIds(
        sessions,
        block,
        weeklyStructureWeeks,
        todayYmd,
    );
    if (driftIds.length === 0) return [];
    const byId = new Map(sessions.map((s) => [s.id, s]));
    const summaries: StructureDriftSessionSummary[] = [];
    for (const id of driftIds) {
        const session = byId.get(id);
        if (!session?.session_date) continue;
        summaries.push({
            id,
            session_date: session.session_date,
            session_name: null,
        });
    }
    return summaries;
}

export function isSessionIdInStructureDriftList(
    sessionId: number,
    driftSummaries: readonly StructureDriftSessionSummary[],
): boolean {
    return driftSummaries.some((row) => row.id === sessionId);
}
