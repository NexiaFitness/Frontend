/**
 * orgCompareCopy.ts — Textos y celdas de la tabla que compara centros o entrenadores.
 * Contexto: cada porcentaje lleva su base. El tono marca un límite fijo (80 % y 50 %, nota
 * bajo 4), nunca al mejor ni al peor de la tabla.
 * Notas de mantenimiento: lo que falta en todas las filas no ocupa columna; compareNotes lo
 * dice una sola vez encima de la tabla.
 * @author Frontend Team
 * @since 2026-12-15
 */

import {
    ORG_RANGE_WORDS,
    clientChangeHasMovement,
    clientChangeLine,
    clientChangeNeedsBreakdown,
    formatSessionsPerClientValue,
    isStillAhead,
    recordCoversFrom,
    trainerRetentionFrom,
} from "@nexia/shared";
import type { OrgCompare, OrgCompareRow } from "@nexia/shared";
import { ORG_NO_DATA, ORG_NO_PREVIOUS_PERIOD } from "./organizationPortalPresentation";
import {
    formatRatioPercent,
    formatSatisfaction,
    formatSatisfactionTrend,
    type OrgFigureTone,
} from "./orgSupervisionCopy";
import { windowDayLabel } from "./orgWindowCopy";

export const ORG_COMPARE_CENTERS = "Centros";
export const ORG_COMPARE_TRAINERS = "Entrenadores";
export const ORG_COMPARE_NAME_CENTER = "Centro";
export const ORG_COMPARE_NAME_TRAINER = "Entrenador";
export const ORG_COMPARE_ACTIVE = "Clientes";
export const ORG_COMPARE_BREAKDOWN = "Detalle del cambio";
export const ORG_COMPARE_RETENTION = "Retención";
export const ORG_COMPARE_COMPLIANCE = "Cumplimiento";
export const ORG_COMPARE_SATISFACTION = "Satisfacción";
export const ORG_COMPARE_SESSIONS = "Sesiones por cliente";
export const ORG_COMPARE_WITHOUT_NEXT = "Sin próxima sesión";
export const ORG_COMPARE_LOW_RATINGS = "Valoraciones bajas sin atender";
export const ORG_COMPARE_EMPTY_CENTERS = "No hay centros en este alcance.";
export const ORG_COMPARE_EMPTY_TRAINERS = "Ningún entrenador tiene clientes en este periodo.";
export const ORG_COMPARE_FLAT = "Sin cambios de clientes en este periodo.";
export const ORG_COMPARE_TRAINER_RETENTION =
    "La retención de un entrenador se calcula con 8 clientes o más y desde 3 meses.";

/** Un centro cerrado después del periodo conserva su fila; sin decirlo parecería abierto. */
export function compareRowName(row: Pick<OrgCompareRow, "name" | "archived">): string {
    return row.archived ? `${row.name} (archivado)` : row.name;
}

const COMPLIANCE_CLEAR = 0.8;
const COMPLIANCE_URGENT = 0.5;
const SATISFACTION_PLAIN_FROM = 4;

export interface CompareCell {
    value: string;
    detail: string | null;
    tone: OrgFigureTone;
}

export type CompareMetricId =
    | "compliance"
    | "satisfaction"
    | "retention"
    | "sessions"
    | "without_next"
    | "low_ratings";

export interface CompareMetric {
    id: CompareMetricId;
    label: string;
    cell: (row: OrgCompareRow) => CompareCell;
    has: (row: OrgCompareRow) => boolean;
}

export function complianceValueTone(completed: number, due: number): OrgFigureTone {
    if (due <= 0) return "neutral";
    const ratio = completed / due;
    if (ratio < COMPLIANCE_URGENT) return "destructive";
    if (ratio < COMPLIANCE_CLEAR) return "warning";
    return "neutral";
}

export function satisfactionValueTone(average: number): OrgFigureTone {
    return average < SATISFACTION_PLAIN_FROM ? "warning" : "neutral";
}

export function compareTitle(row: OrgCompare): string {
    return row.subject === "trainers" ? ORG_COMPARE_TRAINERS : ORG_COMPARE_CENTERS;
}

export function compareNameHeader(row: OrgCompare): string {
    return row.subject === "trainers" ? ORG_COMPARE_NAME_TRAINER : ORG_COMPARE_NAME_CENTER;
}

export function compareEmpty(row: OrgCompare): string {
    return row.subject === "trainers" ? ORG_COMPARE_EMPTY_TRAINERS : ORG_COMPARE_EMPTY_CENTERS;
}

function plain(value: string, detail: string | null = null): CompareCell {
    return { value, detail, tone: "neutral" };
}

/** La línea del cambio solo entra si alguna fila se ha movido; si no, se dice arriba. */
export function compareActiveCell(row: OrgCompareRow, withChange: boolean): CompareCell {
    if (row.active_clients == null) return plain(ORG_NO_DATA);
    return plain(String(row.active_clients), withChange ? clientChangeLine(row.client_change) : null);
}

export function compareComplianceCell(row: OrgCompareRow): CompareCell {
    const { compliance_completed: completed, compliance_due: due } = row;
    if (row.compliance_status !== "value" || completed == null || due == null || due === 0) {
        return plain(ORG_NO_DATA);
    }
    return {
        value: formatRatioPercent(completed / due),
        detail: joinDetail(`${completed} de ${due}`, pointCaption(row.compliance_delta)),
        tone: complianceValueTone(completed, due),
    };
}

export function compareRetentionCell(row: OrgCompareRow): CompareCell {
    const { retention_base: base, retention_retained: retained } = row;
    if (row.retention_status !== "value" || base == null || retained == null || base === 0) {
        return plain(ORG_NO_DATA);
    }
    const same = row.retained_same_trainer;
    const kept = `${retained === 1 ? "Sigue" : "Siguen"} ${retained} de ${base}`;
    const allSame = same != null && same === retained && retained > 1;
    const parts = [
        allSame ? `${kept}, todos con el mismo entrenador` : kept,
        same == null || allSame ? null : `${same} ${same === 1 ? "sigue" : "siguen"} con el mismo entrenador`,
        pointCaption(row.retention_delta),
    ];
    return plain(
        formatRatioPercent(retained / base),
        parts.filter((part) => part != null).join(" · "),
    );
}

export function compareSatisfactionCell(row: OrgCompareRow): CompareCell {
    const { satisfaction_average: average, satisfaction_count: count } = row;
    if (average == null || count == null) return plain(ORG_NO_DATA);
    return {
        value: formatSatisfaction(average),
        detail: joinDetail(count === 1 ? "1 valoración" : `${count} valoraciones`, scoreCaption(row.satisfaction_delta)),
        tone: satisfactionValueTone(average),
    };
}

function compareWithoutNextCell(row: OrgCompareRow): CompareCell {
    const count = row.clients_without_next_session;
    // Es de hoy y los clientes son de ayer: «5 de 6» diría que el sexto tiene sesión, y puede estar en pausa.
    return plain(count == null ? ORG_NO_DATA : String(count));
}

const SHARED_METRICS: CompareMetric[] = [
    {
        id: "compliance",
        label: ORG_COMPARE_COMPLIANCE,
        cell: compareComplianceCell,
        has: (row) => row.compliance_status === "value",
    },
    {
        id: "satisfaction",
        label: ORG_COMPARE_SATISFACTION,
        cell: compareSatisfactionCell,
        has: (row) => row.satisfaction_average != null,
    },
    {
        id: "retention",
        label: ORG_COMPARE_RETENTION,
        cell: compareRetentionCell,
        has: (row) => row.retention_status === "value",
    },
];

const TRAINER_METRICS: CompareMetric[] = [
    {
        id: "sessions",
        label: ORG_COMPARE_SESSIONS,
        cell: (row) => ({ ...formatSessionsPerClientValue(row), tone: "neutral" }),
        has: (row) => row.sessions_per_client_status === "value",
    },
    {
        id: "without_next",
        label: ORG_COMPARE_WITHOUT_NEXT,
        cell: compareWithoutNextCell,
        has: (row) => row.clients_without_next_session != null,
    },
    {
        id: "low_ratings",
        label: ORG_COMPARE_LOW_RATINGS,
        cell: (row) => plain(String(row.low_ratings_open_count)),
        has: () => true,
    },
];

function allMetrics(table: OrgCompare): CompareMetric[] {
    return table.subject === "trainers" ? [...SHARED_METRICS, ...TRAINER_METRICS] : SHARED_METRICS;
}

/** Los datos que tiene al menos una fila. */
export function compareMetrics(table: OrgCompare): CompareMetric[] {
    return allMetrics(table).filter((metric) => table.rows.some(metric.has));
}

export function compareHasMovement(table: OrgCompare): boolean {
    return table.rows.some((row) => clientChangeHasMovement(row.client_change));
}

export function compareNeedsBreakdown(table: OrgCompare): boolean {
    return table.rows.some((row) => clientChangeNeedsBreakdown(row.client_change));
}

/** Lo que falta en toda la tabla, una vez y en palabras. */
/** `above` es la tabla que va justo encima: lo que ella ya dice no se repite. */
export function compareNotes(table: OrgCompare, above?: OrgCompare): string[] {
    const said = above == null ? [] : tableNotes(above, false);
    const changeSaid = above != null && isBeforeRecord(above);
    return tableNotes(table, changeSaid).filter((note) => !said.includes(note));
}

function isBeforeRecord(table: OrgCompare): boolean {
    return table.rows.length > 0 && table.rows.every((row) => row.client_change?.status === "no_history");
}

/** Desde qué día se puede leer. Sin fecha (Todo o a medida), desde cuándo hay registro. */
function recordNotes(table: OrgCompare, changeSaid: boolean): string[] {
    const { history_since: since, range, subject } = table;
    if (since == null) return [];
    const day = recordCoversFrom(range, since);
    if (day == null) {
        return [
            `El cambio de clientes y la retención aún no se pueden calcular: registramos altas y bajas desde el ${windowDayLabel(since, false)}.`,
        ];
    }
    const span = `de ${ORG_RANGE_WORDS[range]}, a partir del ${windowDayLabel(day)}.`;
    if (subject === "centers") return [`El cambio de clientes y la retención ${span}`];
    return [...(changeSaid ? [] : [`El cambio de clientes ${span}`]), trainerRetentionNote(table)];
}

function trainerRetentionNote({ range, history_since: since, end }: OrgCompare): string {
    const day = trainerRetentionFrom(range, since);
    if (!isStillAhead(day, end)) return ORG_COMPARE_TRAINER_RETENTION;
    const from = `a partir del ${windowDayLabel(day)}`;
    return range === "28d" || range === "3m"
        ? `La retención por entrenador, ${from}, con 3 meses o más y al menos 8 clientes.`
        : `La retención por entrenador de ${ORG_RANGE_WORDS[range]}, ${from}, con al menos 8 clientes.`;
}

function tableNotes(table: OrgCompare, changeSaid: boolean): string[] {
    if (table.rows.length === 0) return [];
    const notes: string[] = [];
    const missing = allMetrics(table).filter((metric) => !table.rows.some(metric.has));
    const beforeRecord = isBeforeRecord(table);
    if (beforeRecord) {
        notes.push(...recordNotes(table, changeSaid));
    } else if (table.rows.every((row) => row.client_change != null) && !compareHasMovement(table)) {
        notes.push(ORG_COMPARE_FLAT);
    }
    const lacksRetention = !beforeRecord && missing.some((metric) => metric.id === "retention");
    if (lacksRetention && table.subject === "trainers") notes.push(trainerRetentionNote(table));
    const others = missing.filter(
        (metric) => metric.id !== "retention" || (lacksRetention && table.subject === "centers"),
    );
    if (others.length > 0) {
        notes.push(`Aún no hay datos suficientes de ${joinWords(others.map((metric) => metric.label.toLowerCase()))}.`);
    }
    return notes;
}

function joinWords(words: string[]): string {
    if (words.length < 2) return words.join("");
    return `${words.slice(0, -1).join(", ")} y ${words[words.length - 1]}`;
}

function scoreCaption(delta: string): string | null {
    const text = formatSatisfactionTrend(delta);
    return text == null || text === ORG_NO_PREVIOUS_PERIOD ? null : text;
}

function pointCaption(delta: string): string | null {
    const text = scoreCaption(delta);
    return text == null ? null : `${text} puntos`;
}

function joinDetail(sample: string, caption: string | null): string {
    return caption == null ? sample : `${sample} · ${caption}`;
}
