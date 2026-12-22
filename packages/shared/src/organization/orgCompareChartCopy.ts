/**
 * orgCompareChartCopy.ts — Mensajes del gráfico multi‑línea de cumplimiento (compare).
 */

import type { OrgCompare } from "../types/orgCompare";
import { weekCompliancePercent } from "./orgStatisticsMath";

export const ORG_COMPARE_COMPLIANCE_WEEKS_GAP =
    "Sin semanas con al menos 4 sesiones planificadas en este periodo.";

export const ORG_COMPARE_COMPLIANCE_WEEKS_EMPTY = "Sin datos en este periodo.";

export const ORG_COMPARE_COMPLIANCE_SPARKLINE_GAP =
    "Sin semanas con al menos 4 sesiones planificadas en el rango.";

function rowPeriodHasCompliance(row: OrgCompare["rows"][number]): boolean {
    return (
        row.compliance_status === "value" &&
        row.compliance_completed != null &&
        row.compliance_due != null &&
        row.compliance_due > 0
    );
}

function rowHasValuedWeek(row: OrgCompare["rows"][number]): boolean {
    return row.compliance_weeks.some((week) => weekCompliancePercent(week) != null);
}

export function compareHasValuedComplianceWeek(compare: OrgCompare): boolean {
    return compare.rows.some(rowHasValuedWeek);
}

export function compareComplianceChartEmptyMessage(compare: OrgCompare): string {
    if (compare.rows.length === 0) {
        return ORG_COMPARE_COMPLIANCE_WEEKS_EMPTY;
    }
    const anyPeriod = compare.rows.some(rowPeriodHasCompliance);
    const anyWeek = compare.rows.some(rowHasValuedWeek);
    if (anyPeriod && !anyWeek) {
        return ORG_COMPARE_COMPLIANCE_WEEKS_GAP;
    }
    return ORG_COMPARE_COMPLIANCE_WEEKS_EMPTY;
}