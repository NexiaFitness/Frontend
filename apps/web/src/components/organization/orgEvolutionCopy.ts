/**
 * orgEvolutionCopy.ts — Textos de los rangos y de las tres líneas.
 * La cifra de 28 días no dice «cálculo vivo»: esa fila ya la cerró la noche.
 * Un hueco no se nombra como cero.
 */

import type { OrgEvolution, OrgEvolutionRange, OrgSeriesPoint } from "@nexia/shared";
import { ORG_NO_DATA, ORG_NO_PREVIOUS_PERIOD } from "./organizationPortalPresentation";
import {
    formatRatioPercent,
    formatSatisfaction,
    formatSatisfactionTrend,
    type OrgFigureTone,
} from "./orgSupervisionCopy";
import {
    ORG_WINDOW_CENSUS,
    ORG_WINDOW_COMPLIANCE,
    ORG_WINDOW_EMPTY,
    ORG_WINDOW_SATISFACTION,
    windowDayLabel,
} from "./orgWindowCopy";

export const ORG_EVOLUTION_RANGES: { id: OrgEvolutionRange; label: string }[] = [
    { id: "28d", label: "28 días" },
    { id: "3m", label: "3 meses" },
    { id: "6m", label: "6 meses" },
    { id: "1y", label: "1 año" },
    { id: "all", label: "Todo" },
    { id: "custom", label: "Entre fechas" },
];

export const ORG_EVOLUTION_FROM = "Desde";
export const ORG_EVOLUTION_TO = "Hasta";
export const ORG_EVOLUTION_LIVE =
    "Ayer aún no está cerrado. Estas cifras y las tablas son el cálculo de ahora.";
export const ORG_EVOLUTION_CLIENTS = "Clientes";
export const ORG_EVOLUTION_SERVICE = "Servicio";
export const ORG_EVOLUTION_WORK = "Trabajo";
export const ORG_EVOLUTION_WEEKS = "Cumplimiento por semana";
export const ORG_EVOLUTION_MONTHS = "Satisfacción por mes";
export const ORG_EVOLUTION_SERVICE_NOTE =
    "Cálculo vivo. Donde la semana no llega a 4 sesiones, o el mes a 4 valoraciones, la línea se corta.";
export const ORG_EVOLUTION_WORK_NOTE = "Sesiones completadas por cliente activo, en cada semana cerrada.";
export const ORG_EVOLUTION_GAP = "Sin datos en este periodo.";
export const ORG_EVOLUTION_SHORT = "Hace falta más historia para ver la evolución.";
/** Una semana de noches. Dos días no son una línea: la fecha se pega al eje. */
export const ORG_CLIENTS_MIN_POINTS = 7;
/** La misma regla que la actividad semanal del atleta: un solo tramo no se dibuja. */
export const ORG_WEEKS_MIN_POINTS = 2;
/** Dos meses dentro de 28 días son un tramo plano. Por semana no llega al suelo de 4 valoraciones. */
export const ORG_MONTHS_MIN_POINTS = 3;
export const ORG_EVOLUTION_FLAT = "Sin altas ni bajas en este periodo.";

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

export function evolutionTodayLine(attention: number, active: number, scope?: string): string {
    const attentionLabel = attention === 1 ? "1 en atención" : `${attention} en atención`;
    const activeLabel = active === 1 ? "1 activo" : `${active} activos`;
    const pulse = `${attentionLabel} · ${activeLabel}`;
    if (scope != null && scope !== "") return `${scope}, hoy · ${pulse}`;
    return `Hoy · ${pulse}`;
}

export function evolutionEmptyNote(row: OrgEvolution): string | null {
    if (row.closed || row.clients.some((point) => point.value != null)) return null;
    return ORG_WINDOW_EMPTY;
}

export function evolutionFigures(row: OrgEvolution): EvolutionFigure[] {
    return [complianceFigure(row), satisfactionFigure(row), censusFigure(row)];
}

export function seriesHasValue(points: OrgSeriesPoint[]): boolean {
    return points.some((point) => point.value != null);
}

/** Recharts aprieta las últimas fechas. Estas quedan a la misma distancia, con los dos extremos. */
export function evenAxisLabels(labels: string[], maximum = 8): string[] {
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
    return seriesHasValue(points) && !seriesCanDraw(points, minimum) ? ORG_EVOLUTION_SHORT : ORG_EVOLUTION_GAP;
}

export function clientsNote(row: OrgEvolution, withStart = true): string | null {
    const counts = movementNote(row);
    const from = withStart && row.series_from != null ? windowDayLabel(row.series_from) : null;
    const started = from != null ? `Serie desde el ${from}` : null;
    return [counts, started].filter((part) => part != null).join(". ") || null;
}

function complianceFigure(row: OrgEvolution): EvolutionFigure {
    if (
        row.compliance_status !== "value" ||
        row.compliance_completed == null ||
        row.compliance_due == null ||
        row.compliance_due === 0
    ) {
        return { label: ORG_WINDOW_COMPLIANCE, value: ORG_NO_DATA, caption: compareCaption(row, row.compliance_delta, true) };
    }
    return {
        label: ORG_WINDOW_COMPLIANCE,
        value: formatRatioPercent(row.compliance_completed / row.compliance_due),
        meta: `${row.compliance_completed} de ${row.compliance_due}`,
        caption: compareCaption(row, row.compliance_delta, true),
    };
}

function satisfactionFigure(row: OrgEvolution): EvolutionFigure {
    if (row.satisfaction_average == null) {
        return { label: ORG_WINDOW_SATISFACTION, value: ORG_NO_DATA, caption: compareCaption(row, row.satisfaction_delta, false) };
    }
    const count = row.satisfaction_count ?? 0;
    return {
        label: ORG_WINDOW_SATISFACTION,
        value: formatSatisfaction(row.satisfaction_average),
        meta: count === 1 ? "1 valoración" : `${count} valoraciones`,
        caption: compareCaption(row, row.satisfaction_delta, false),
    };
}

function censusFigure(row: OrgEvolution): EvolutionFigure {
    if (row.active_clients == null) {
        return { label: ORG_WINDOW_CENSUS, value: ORG_NO_DATA, caption: censusCaption(row) };
    }
    const figure: EvolutionFigure = {
        label: ORG_WINDOW_CENSUS,
        value: String(row.active_clients),
        caption: censusCaption(row),
    };
    if (!row.census_complete || row.joined_count == null || row.reactivated_count == null || row.left_count == null) {
        return figure;
    }
    const net = row.joined_count + row.reactivated_count - row.left_count;
    figure.meta = net > 0 ? `+${net} netos` : `${net} netos`;
    return figure;
}

function compareCaption(row: OrgEvolution, delta: string, points: boolean): string | undefined {
    if (!row.compares || delta === "") return undefined;
    const text = formatSatisfactionTrend(delta);
    if (text == null) return undefined;
    if (text === ORG_NO_PREVIOUS_PERIOD || !points) return text;
    return `${text} puntos`;
}

function censusCaption(row: OrgEvolution): string | undefined {
    if (!row.compares || row.census_delta !== "no_previous_period") return undefined;
    return ORG_NO_PREVIOUS_PERIOD;
}

function movementNote(row: OrgEvolution): string | null {
    if (!row.census_complete || row.joined_count == null || row.left_count == null || row.reactivated_count == null) {
        return null;
    }
    const parts = [
        countPhrase(row.joined_count, "alta", "altas"),
        countPhrase(row.left_count, "baja", "bajas"),
        countPhrase(row.reactivated_count, "reactivación", "reactivaciones"),
    ].filter((part) => part != null);
    return parts.length > 0 ? parts.join(" · ") : ORG_EVOLUTION_FLAT;
}

function countPhrase(count: number, one: string, many: string): string | null {
    if (count === 0) return null;
    return count === 1 ? `1 ${one}` : `${count} ${many}`;
}
