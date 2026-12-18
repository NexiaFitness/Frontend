/**
 * orgClientHistoryDisplay.ts — Cálculos de la ficha empresa (F5).
 */

import type { OrgClientHistoryWeek } from "../types/orgClientHistory";
import { weekComplianceRatio } from "./orgStatisticsMath";

export function orgClientWeekComplianceRatio(week: OrgClientHistoryWeek): number | null {
    return weekComplianceRatio(week);
}

export function orgClientWeekCompliancePercent(
    week: OrgClientHistoryWeek,
    locale: string = "es-ES",
): string | null {
    const ratio = orgClientWeekComplianceRatio(week);
    if (ratio == null) return null;
    return `${Math.round(ratio * 100).toLocaleString(locale)} %`;
}