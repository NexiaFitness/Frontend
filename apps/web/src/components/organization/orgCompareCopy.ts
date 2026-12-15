/**
 * orgCompareCopy.ts — Textos de la tabla que compara centros o entrenadores.
 * El cambio es texto. No tiene color. Bajo el suelo, una sola palabra.
 */

import type { OrgCompare, OrgCompareRow } from "@nexia/shared";
import { ORG_NO_DATA, ORG_NO_PREVIOUS_PERIOD } from "./organizationPortalPresentation";
import { formatRatioPercent, formatSatisfaction, formatSatisfactionTrend } from "./orgSupervisionCopy";

export const ORG_COMPARE_CENTERS = "Centros";
export const ORG_COMPARE_TRAINERS = "Entrenadores";
export const ORG_COMPARE_NAME_CENTER = "Centro";
export const ORG_COMPARE_NAME_TRAINER = "Entrenador";
export const ORG_COMPARE_ACTIVE = "Activos";
export const ORG_COMPARE_COMPLIANCE = "Cumplimiento";
export const ORG_COMPARE_SATISFACTION = "Satisfacción";
export const ORG_COMPARE_EMPTY_CENTERS = "No hay centros en este alcance.";
export const ORG_COMPARE_EMPTY_TRAINERS = "Ningún entrenador tiene clientes en este periodo.";
export const ORG_COMPARE_TRAINER_LIVE =
    "Cálculo vivo. Una sesión editada mueve la fila del entrenador. La del centro, no.";

const NO_PREVIOUS = "no_previous_period";

export function compareTitle(row: OrgCompare): string {
    return row.subject === "trainers" ? ORG_COMPARE_TRAINERS : ORG_COMPARE_CENTERS;
}

export function compareNameHeader(row: OrgCompare): string {
    return row.subject === "trainers" ? ORG_COMPARE_NAME_TRAINER : ORG_COMPARE_NAME_CENTER;
}

export function compareEmpty(row: OrgCompare): string {
    return row.subject === "trainers" ? ORG_COMPARE_EMPTY_TRAINERS : ORG_COMPARE_EMPTY_CENTERS;
}

/** Only the trainer rows are a fresh count when the cards still belong to the night. */
export function compareLiveNote(row: OrgCompare): string | null {
    if (row.subject !== "trainers" || !row.live) return null;
    return ORG_COMPARE_TRAINER_LIVE;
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
