/**
 * orgClientHistoryDisplay.ts — Cálculos de la ficha empresa (F5).
 */

import type { OrgClientHistoryWeek } from "../types/orgClientHistory";

export function orgClientWeekComplianceRatio(week: OrgClientHistoryWeek): number | null {
    if (week.compliance_status === "insufficient") return null;
    if (week.compliance_due == null || week.compliance_due === 0) return null;
    if (week.compliance_completed == null) return null;
    return week.compliance_completed / week.compliance_due;
}

export function orgClientWeekCompliancePercent(
    week: OrgClientHistoryWeek,
    locale: string = "es-ES",
): string | null {
    const ratio = orgClientWeekComplianceRatio(week);
    if (ratio == null) return null;
    return `${Math.round(ratio * 100).toLocaleString(locale)} %`;
}