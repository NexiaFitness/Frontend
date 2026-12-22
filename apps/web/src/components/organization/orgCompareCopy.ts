/**
 * orgCompareCopy.ts — Textos de la tabla que compara centros o entrenadores.
 * El cambio es texto. El tono marca un suelo ya cerrado (80 % y 50 %, nota bajo 4).
 */

import { formatSessionsPerClientValue } from "@nexia/shared";
import type { OrgCompare, OrgCompareRow } from "@nexia/shared";
import { ORG_NO_DATA, ORG_NO_PREVIOUS_PERIOD } from "./organizationPortalPresentation";
import {
    formatRatioPercent,
    formatSatisfaction,
    formatSatisfactionTrend,
    type OrgFigureTone,
} from "./orgSupervisionCopy";
import { windowDayLabel } from "./orgWindowCopy";

const RETENTION_FOLLOW_COMPANY = "Siguen en la empresa";
const RETENTION_FOLLOW_TRAINER = "Siguen con el mismo entrenador";

export const ORG_COMPARE_CENTERS = "Centros";
export const ORG_COMPARE_TRAINERS = "Entrenadores";
export const ORG_COMPARE_NAME_CENTER = "Centro";
export const ORG_COMPARE_NAME_TRAINER = "Entrenador";
export const ORG_COMPARE_ACTIVE = "Clientes";
export const ORG_COMPARE_NET = "Netos";
export const ORG_COMPARE_RETENTION = "Retención";
export const ORG_COMPARE_COMPLIANCE = "Cumplimiento";
export const ORG_COMPARE_SATISFACTION = "Satisfacción";
export const ORG_COMPARE_SESSIONS = "Sesiones por cliente";
export const ORG_COMPARE_WITHOUT_NEXT = "Sin próxima (hoy)";
export const ORG_COMPARE_LOW_RATINGS = "Valor. bajas sin seguimiento";
export const ORG_COMPARE_EMPTY_CENTERS = "No hay centros en este alcance.";
export const ORG_COMPARE_EMPTY_TRAINERS = "Ningún entrenador tiene clientes en este periodo.";
export const ORG_COMPARE_LIVE =
    "Cálculo vivo. Una sesión editada mueve estas filas. La ventana de 28 días cerrada, no.";

const NO_PREVIOUS = "no_previous_period";
const COMPLIANCE_CLEAR = 0.8;
const COMPLIANCE_URGENT = 0.5;
const SATISFACTION_PLAIN_FROM = 4;

export function complianceValueTone(completed: number, due: number): OrgFigureTone {
    if (due <= 0) return "neutral";
    const ratio = completed / due;
    if (ratio < COMPLIANCE_URGENT) return "destructive";
    if (ratio < COMPLIANCE_CLEAR) return "warning";
    return "neutral";
}

export function satisfactionValueTone(average: number): OrgFigureTone {
    if (average < SATISFACTION_PLAIN_FROM) return "warning";
    return "neutral";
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

export function compareLiveNote(row: OrgCompare): string | null {
    return row.live ? ORG_COMPARE_LIVE : null;
}

export function compareHistoryNote(row: OrgCompare): string | null {
    if (row.history_since == null || row.start >= row.history_since) return null;
    return `Datos desde ${windowDayLabel(row.history_since)}`;
}

/**
 * When the whole table lacks a previous window, one line is enough.
 * A single center that opened later still says it on its own cell.
 */
export function comparePeriodNote(row: OrgCompare): string | null {
    const deltas = row.rows.flatMap((item) => [
        item.active_delta,
        item.compliance_delta,
        item.satisfaction_delta,
    ]);
    const present = deltas.filter((delta) => delta !== "");
    if (present.length === 0 || present.some((delta) => delta !== NO_PREVIOUS)) return null;
    return ORG_NO_PREVIOUS_PERIOD;
}

export function compareActiveCell(
    row: OrgCompareRow,
    omitMissing = false,
): { value: string; detail: string | null } {
    if (row.active_clients == null) return { value: ORG_NO_DATA, detail: null };
    return { value: String(row.active_clients), detail: countCaption(row.active_delta, omitMissing) };
}

export function compareComplianceCell(
    row: OrgCompareRow,
    omitMissing = false,
): { value: string; detail: string | null } {
    if (row.compliance_status !== "value" || row.compliance_completed == null || row.compliance_due == null) {
        return { value: ORG_NO_DATA, detail: null };
    }
    const ratio = row.compliance_due === 0 ? 0 : row.compliance_completed / row.compliance_due;
    const sample = `${row.compliance_completed} de ${row.compliance_due}`;
    return {
        value: formatRatioPercent(ratio),
        detail: joinDetail(sample, pointCaption(row.compliance_delta, omitMissing)),
    };
}

export function compareNetCell(row: OrgCompareRow): { value: string; detail: string | null } {
    if (row.client_net === "") return { value: "—", detail: null };
    return { value: row.client_net, detail: null };
}

export function compareRetentionCell(
    row: OrgCompareRow,
    omitMissing = false,
): { value: string; detail: string | null } {
    if (row.retention_status === "no_history") {
        return { value: ORG_NO_DATA, detail: "Historia incompleta" };
    }
    if (row.retention_status !== "value" || row.retention_base == null || row.retention_retained == null) {
        return { value: ORG_NO_DATA, detail: null };
    }
    const ratio = row.retention_base === 0 ? 0 : row.retention_retained / row.retention_base;
    const company = `${RETENTION_FOLLOW_COMPANY}: ${row.retention_retained} de ${row.retention_base}`;
    const same =
        row.retained_same_trainer != null
            ? `${RETENTION_FOLLOW_TRAINER}: ${row.retained_same_trainer}`
            : null;
    const detailParts = [company, same, pointCaption(row.retention_delta, omitMissing)].filter(
        (part) => part != null && part !== "",
    );
    return {
        value: formatRatioPercent(ratio),
        detail: detailParts.join(" · "),
    };
}

export function compareSessionsPerClientCell(row: OrgCompareRow): { value: string; detail: string | null } {
    return formatSessionsPerClientValue(row);
}

export function compareWithoutNextCell(row: OrgCompareRow): { value: string; detail: string | null } {
    if (row.clients_without_next_session == null) return { value: "—", detail: null };
    return { value: String(row.clients_without_next_session), detail: null };
}

export function compareLowRatingsCell(row: OrgCompareRow): { value: string; detail: string | null } {
    return { value: String(row.low_ratings_open_count), detail: null };
}

export function compareSatisfactionCell(
    row: OrgCompareRow,
    omitMissing = false,
): { value: string; detail: string | null } {
    if (row.satisfaction_average == null || row.satisfaction_count == null) {
        return { value: ORG_NO_DATA, detail: null };
    }
    const sample = row.satisfaction_count === 1 ? "1 valoración" : `${row.satisfaction_count} valoraciones`;
    return {
        value: formatSatisfaction(row.satisfaction_average),
        detail: joinDetail(sample, scoreCaption(row.satisfaction_delta, omitMissing)),
    };
}

function countCaption(delta: string, omitMissing: boolean): string | null {
    if (delta === "" || (omitMissing && delta === NO_PREVIOUS)) return null;
    if (delta === NO_PREVIOUS) return ORG_NO_PREVIOUS_PERIOD;
    return /^[+-]\d+$/.test(delta) ? delta : null;
}

function pointCaption(delta: string, omitMissing: boolean): string | null {
    const text = scoreCaption(delta, omitMissing);
    if (text == null || text === ORG_NO_PREVIOUS_PERIOD) return text;
    return `${text} puntos`;
}

function scoreCaption(delta: string, omitMissing: boolean): string | null {
    if (omitMissing && delta === NO_PREVIOUS) return null;
    return formatSatisfactionTrend(delta) ?? null;
}

function joinDetail(sample: string, caption: string | null): string {
    return caption == null ? sample : `${sample} · ${caption}`;
}
