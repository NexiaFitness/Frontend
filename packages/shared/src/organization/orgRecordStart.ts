/**
 * orgRecordStart.ts — Desde qué día se puede leer un dato que necesita el registro de altas y bajas.
 * Contexto: la retención compara el inicio del periodo con el final. Si el periodo empieza antes
 * del registro no hay inicio. El periodo termina ayer, así que el día de lectura es el siguiente.
 * Notas de mantenimiento: es el primer día posible, no una promesa; además hace falta el mínimo de
 * clientes. Los meses se cuentan como en org_metric_ranges.add_months: un mes corto recorta el día.
 * Un rango a medida o «Todo» no avanza con los días, y no tiene fecha.
 * @author Frontend Team
 * @since 9.1.0
 */

import type { OrgEvolutionRange } from "../types/orgEvolution";

const DAY = 86_400_000;
const DAYS_28 = 28;
const MONTHS: Partial<Record<OrgEvolutionRange, number>> = { "3m": 3, "6m": 6, "1y": 12 };
/** Un entrenador necesita al menos este periodo (TRAINER_RETENTION_MIN_SPAN). */
const TRAINER_SHORTEST: OrgEvolutionRange = "3m";

export const ORG_RANGE_WORDS: Partial<Record<OrgEvolutionRange, string>> = {
    "28d": "28 días",
    "3m": "3 meses",
    "6m": "6 meses",
    "1y": "1 año",
};

function parseDay(iso: string): Date | null {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    const day = new Date(`${iso}T00:00:00Z`);
    return Number.isNaN(day.getTime()) ? null : day;
}

function isoDay(day: Date): string {
    return day.toISOString().slice(0, 10);
}

function addDays(day: Date, count: number): Date {
    return new Date(day.getTime() + count * DAY);
}

function addMonths(day: Date, count: number): Date {
    const first = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth() + count, 1));
    const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
    first.setUTCDate(Math.min(day.getUTCDate(), last));
    return first;
}

/** El primer día en que el periodo entero cae dentro del registro. */
export function recordCoversFrom(range: OrgEvolutionRange, historySince: string | null): string | null {
    const since = historySince == null ? null : parseDay(historySince);
    if (since == null) return null;
    if (range === "28d") return isoDay(addDays(since, DAYS_28));
    const months = MONTHS[range];
    if (months == null) return null;
    let end = addMonths(since, months);
    while (addMonths(end, -months) < since) end = addDays(end, 1);
    return isoDay(addDays(end, 1));
}

/** Con 28 días la retención de un entrenador no existe: cuenta el periodo de 3 meses. */
export function trainerRetentionFrom(range: OrgEvolutionRange, historySince: string | null): string | null {
    return recordCoversFrom(range === "28d" ? TRAINER_SHORTEST : range, historySince);
}

/** `lastDay` es el final del periodo, que es ayer. */
export function isStillAhead(day: string | null, lastDay: string): day is string {
    const end = parseDay(lastDay);
    return day != null && end != null && day > isoDay(addDays(end, 1));
}

/**
 * La semana en curso, mientras no llegue al mínimo de sesiones, no es un hueco: aún no ha pasado.
 * Una semana cerrada sin datos sí se queda, porque el hueco es real.
 */
export function withoutRunningWeek<T extends { start: string; end: string }>(
    weeks: readonly T[],
    hasValue: (week: T) => boolean,
): T[] {
    const last = weeks[weeks.length - 1];
    if (last == null || hasValue(last)) return [...weeks];
    const end = parseDay(last.end);
    const closed = end == null || end.getUTCDay() === 0;
    return closed ? [...weeks] : weeks.slice(0, -1);
}
