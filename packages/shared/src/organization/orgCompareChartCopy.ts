/**
 * orgCompareChartCopy.ts — Cuándo se dibuja el cumplimiento semanal de una fila y qué se dice si no.
 * Contexto: un gráfico pequeño por centro y la línea de cada entrenador en la tabla.
 * Notas de mantenimiento: una semana necesita 4 sesiones previstas; una línea, dos semanas.
 * @author Frontend Team
 * @since 8.0.0
 */

import type { OrgCompareRow, OrgCompareWeek } from "../types/orgCompare";
import { withoutRunningWeek } from "./orgRecordStart";
import { weekCompliancePercent } from "./orgStatisticsMath";

export const ORG_COMPLIANCE_WEEKS_FLOOR = "Ninguna semana llega a 4 sesiones previstas.";
export const ORG_COMPLIANCE_WEEKS_SINGLE = "Solo hay una semana con datos.";
export const ORG_COMPLIANCE_WEEKS_EMPTY = "Sin datos en este periodo.";

const MIN_WEEKS = 2;

/** Las semanas que se dibujan: sin la que está en curso mientras no tenga datos. */
export function complianceWeeksToDraw(row: OrgCompareRow): OrgCompareWeek[] {
    return withoutRunningWeek(row.compliance_weeks, (week) => weekCompliancePercent(week) != null);
}

function valuedWeeks(row: OrgCompareRow): number {
    return row.compliance_weeks.filter((week) => weekCompliancePercent(week) != null).length;
}

export function hasComplianceLine(row: OrgCompareRow): boolean {
    return valuedWeeks(row) >= MIN_WEEKS;
}

/** null cuando sí hay línea. */
export function complianceLineGap(row: OrgCompareRow): string | null {
    const weeks = valuedWeeks(row);
    if (weeks >= MIN_WEEKS) return null;
    if (weeks > 0) return ORG_COMPLIANCE_WEEKS_SINGLE;
    return row.compliance_status === "value" ? ORG_COMPLIANCE_WEEKS_FLOOR : ORG_COMPLIANCE_WEEKS_EMPTY;
}
