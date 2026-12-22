/**
 * orgEvolutionCopy.ts — Rangos de Estadísticas y cuándo se dibuja una línea.
 * Contexto: el rango acaba ayer en Madrid. «Desde el principio» solo se ofrece cuando hay
 * historia para que diga algo distinto de los 28 días.
 * Notas de mantenimiento: un hueco no se nombra como cero.
 * @author Frontend Team
 * @since 2026-12-15
 */

import type { OrgEvolution, OrgEvolutionRange, OrgSeriesPoint } from "@nexia/shared";
import type { OrgFigureTone } from "./orgSupervisionCopy";
import { windowDayLabel, windowRangeShort } from "./orgWindowCopy";

export interface EvolutionRangeOption {
    id: OrgEvolutionRange;
    label: string;
}

export const ORG_EVOLUTION_RANGES: EvolutionRangeOption[] = [
    { id: "28d", label: "28 días" },
    { id: "3m", label: "3 meses" },
    { id: "6m", label: "6 meses" },
    { id: "1y", label: "1 año" },
    { id: "all", label: "Desde el principio" },
    { id: "custom", label: "Elegir fechas" },
];

export const ORG_EVOLUTION_RANGE = "Periodo";
export const ORG_EVOLUTION_FROM = "Desde";
export const ORG_EVOLUTION_TO = "Hasta";
export const ORG_EVOLUTION_PICK_DATES = "Elige las dos fechas para ver los datos.";
export const ORG_EVOLUTION_OPEN = "Los datos de ayer aún pueden cambiar.";
export const ORG_EVOLUTION_WEEKS = "Cumplimiento semana a semana";
export const ORG_EVOLUTION_GAP = "Sin datos en este periodo.";
export const ORG_EVOLUTION_SHORT = "Hace falta más historia para ver la evolución.";
/** Una semana de noches. Dos días no son una línea: la fecha se pega al eje. */
export const ORG_CLIENTS_MIN_POINTS = 7;
/** La misma regla que la actividad semanal del atleta: un solo tramo no se dibuja. */
export const ORG_WEEKS_MIN_POINTS = 2;
const FULL_HISTORY_DAYS = 28;
const DAY_MS = 86_400_000;

export interface EvolutionFigure {
    label: string;
    value: string;
    meta?: string;
    caption?: string;
    tone?: OrgFigureTone;
}

/** Ayer en Madrid. El rango no puede acabar hoy: el día no está cerrado. */
export function madridYesterdayIso(now = new Date()): string {
    const iso = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(now);
    const [year, month, day] = iso.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, day - 1)).toISOString().slice(0, 10);
}

/** Con menos de 28 días registrados, «Desde el principio» no añade nada. */
export function rangeOptions(
    selected: OrgEvolutionRange,
    historySince: string | null | undefined,
    yesterday: string,
): EvolutionRangeOption[] {
    const days =
        historySince == null ? 0 : (Date.parse(yesterday) - Date.parse(historySince)) / DAY_MS + 1;
    if (selected === "all" || days >= FULL_HISTORY_DAYS) return ORG_EVOLUTION_RANGES;
    return ORG_EVOLUTION_RANGES.filter((item) => item.id !== "all");
}

/** Solo si el periodo llega a ayer y la noche aún no lo ha cerrado. */
export function openDayNote(row: OrgEvolution, yesterday: string): string | null {
    return !row.closed && row.end === yesterday ? ORG_EVOLUTION_OPEN : null;
}

/** «15 dic – 21 dic». La semana que aún no ha acabado lo dice. */
export function weekLabel(point: { start: string; end: string }, yesterday = madridYesterdayIso()): string {
    const range =
        point.start === point.end
            ? windowDayLabel(point.start, false)
            : windowRangeShort(point.start, point.end);
    const running = point.end === yesterday && new Date(`${point.end}T00:00:00Z`).getUTCDay() !== 0;
    return running ? `${range ?? point.end} (semana en curso)` : (range ?? point.end);
}

/** Eje vertical y márgenes: lo que no es zona de fechas. */
const AXIS_RESERVED_PX = 88;
/** Una fecha corta («21 dic») y el aire que la separa de la siguiente. */
const AXIS_LABEL_GAP_PX = 60;
const AXIS_LABELS_MIN = 2;
const AXIS_LABELS_MAX = 8;

/** Cuántas fechas caben sin pisarse. Los dos extremos salen siempre. */
export function axisLabelCount(chartWidth: number): number {
    const fits = Math.floor((chartWidth - AXIS_RESERVED_PX) / AXIS_LABEL_GAP_PX) + 1;
    return Math.min(AXIS_LABELS_MAX, Math.max(AXIS_LABELS_MIN, fits));
}

/** Recharts aprieta las últimas fechas. Estas quedan a la misma distancia, con los dos extremos. */
export function evenAxisLabels(labels: string[], maximum = AXIS_LABELS_MAX): string[] {
    if (labels.length <= maximum) return labels;
    const last = labels.length - 1;
    const slots = maximum - 1;
    const seen = new Set<number>();
    const indexes: number[] = [];
    for (let slot = 0; slot <= slots; slot += 1) {
        const index = Math.round((slot * last) / slots);
        if (seen.has(index)) continue;
        seen.add(index);
        indexes.push(index);
    }
    return indexes.map((index) => labels[index] ?? "");
}

export function seriesCanDraw(points: OrgSeriesPoint[], minimum: number): boolean {
    return points.filter((point) => point.value != null).length >= minimum;
}

export function seriesEmptyCopy(points: OrgSeriesPoint[], minimum: number): string {
    const some = points.some((point) => point.value != null);
    return some && !seriesCanDraw(points, minimum) ? ORG_EVOLUTION_SHORT : ORG_EVOLUTION_GAP;
}
