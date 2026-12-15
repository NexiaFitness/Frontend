/**
 * orgWindowCopy.ts — Textos de la ventana que acaba ayer.
 * La banda y la pantalla leen lo mismo. No hay flecha.
 */

import type { OrgWindow } from "@nexia/shared";
import { ORG_NO_DATA } from "./organizationPortalPresentation";
import { formatRatioPercent, formatSatisfaction } from "./orgSupervisionCopy";

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export const ORG_WINDOW_TITLE = "Últimos 28 días";
export const ORG_WINDOW_LINK = "Ver estadísticas";
export const ORG_STATISTICS_TITLE = "Estadísticas";
export const ORG_WINDOW_COMPLIANCE = "Cumplimiento";
export const ORG_WINDOW_SATISFACTION = "Satisfacción";
export const ORG_WINDOW_CENSUS = "Clientes activos";

export interface WindowFigure {
    label: string;
    value: string;
    meta?: string;
}

function dayParts(iso: string): { year: number; month: number; day: number } | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (match == null) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    return { year, month, day };
}

function dayLabel(parts: { year: number; month: number; day: number }, withYear: boolean): string {
    const body = `${parts.day} ${MONTHS[parts.month - 1]}`;
    return withYear ? `${body} ${parts.year}` : body;
}

/** «17 nov – 14 dic 2026». El año se repite si la ventana lo cruza. */
export function windowRangeLabel(start: string, end: string): string | null {
    const from = dayParts(start);
    const to = dayParts(end);
    if (from == null || to == null) return null;
    return `${dayLabel(from, from.year !== to.year)} – ${dayLabel(to, true)}`;
}

function complianceFigure(row: OrgWindow): WindowFigure {
    if (
        !row.closed ||
        row.compliance_status !== "value" ||
        row.compliance_completed == null ||
        row.compliance_due == null ||
        row.compliance_due === 0
    ) {
        return { label: ORG_WINDOW_COMPLIANCE, value: ORG_NO_DATA };
    }
    return {
        label: ORG_WINDOW_COMPLIANCE,
        value: formatRatioPercent(row.compliance_completed / row.compliance_due),
        meta: `${row.compliance_completed} de ${row.compliance_due}`,
    };
}

function satisfactionFigure(row: OrgWindow): WindowFigure {
    if (!row.closed || row.satisfaction_average == null) {
        return { label: ORG_WINDOW_SATISFACTION, value: ORG_NO_DATA };
    }
    const count = row.satisfaction_count ?? 0;
    return {
        label: ORG_WINDOW_SATISFACTION,
        value: formatSatisfaction(row.satisfaction_average),
        meta: count === 1 ? "1 valoración" : `${count} valoraciones`,
    };
}

function censusFigure(row: OrgWindow): WindowFigure {
    if (!row.closed || row.active_clients == null) {
        return { label: ORG_WINDOW_CENSUS, value: ORG_NO_DATA };
    }
    if (
        !row.census_complete ||
        row.joined_count == null ||
        row.reactivated_count == null ||
        row.left_count == null
    ) {
        return { label: ORG_WINDOW_CENSUS, value: String(row.active_clients) };
    }
    const net = row.joined_count + row.reactivated_count - row.left_count;
    const signed = net > 0 ? `+${net}` : String(net);
    return {
        label: ORG_WINDOW_CENSUS,
        value: String(row.active_clients),
        meta: `${signed} netos`,
    };
}

export function windowFigures(row: OrgWindow): WindowFigure[] {
    return [complianceFigure(row), satisfactionFigure(row), censusFigure(row)];
}
