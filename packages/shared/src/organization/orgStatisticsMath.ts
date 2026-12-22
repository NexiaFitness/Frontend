/**
 * orgStatisticsMath.ts — Cálculos puros de Estadísticas empresa (spec 19).
 * Contexto: portfolio y compare; sin DOM ni formato de locale en la UI.
 * Notas de mantenimiento: ratios devuelven null si no hay denominador.
 * @author Frontend Team
 * @since 8.0.0
 */

import type { OrgCompareRow } from "../types/orgCompare";
import type { OrgPortfolio } from "../types/orgPortfolio";

export interface OrgPortfolioMonthSlice {
    joined: number;
    reactivated: number;
    left: number;
}

export function sumLeaveReasonCounts(
    rows: ReadonlyArray<{ count: number }>,
): number {
    return rows.reduce((sum, row) => sum + row.count, 0);
}

export function portfolioMonthMovementParts(months: ReadonlyArray<OrgPortfolioMonthSlice>): string[] {
    const joined = months.reduce((sum, row) => sum + row.joined, 0);
    const left = months.reduce((sum, row) => sum + row.left, 0);
    const reactivated = months.reduce((sum, row) => sum + row.reactivated, 0);
    return [
        countPhrase(joined, "alta", "altas"),
        countPhrase(left, "baja", "bajas"),
        countPhrase(reactivated, "vuelve", "vuelven"),
    ].filter((part): part is string => part != null);
}

function countPhrase(count: number, one: string, many: string): string | null {
    return count === 0 ? null : `${count} ${count === 1 ? one : many}`;
}

export function portfolioMonthMovementCaption(months: ReadonlyArray<OrgPortfolioMonthSlice>): string {
    const parts = portfolioMonthMovementParts(months);
    return parts.length > 0 ? parts.join(" · ") : "Nadie se ha dado de alta ni de baja";
}

export function monthCensusBarMax(months: ReadonlyArray<OrgPortfolioMonthSlice>): number {
    if (months.length === 0) return 1;
    const peaks = months.map((month) => Math.max(month.left, month.joined + month.reactivated));
    return Math.max(...peaks, 1);
}

export interface OrgComplianceWeekCounts {
    compliance_status: "insufficient" | "value";
    compliance_completed: number | null;
    compliance_due: number | null;
}

/** Hechas / debidas de una semana. null si no hay dato válido. */
export function weekComplianceRatio(week: OrgComplianceWeekCounts): number | null {
    if (week.compliance_status === "insufficient") return null;
    if (week.compliance_due == null || week.compliance_due === 0) return null;
    if (week.compliance_completed == null) return null;
    return week.compliance_completed / week.compliance_due;
}

/** Porcentaje entero (0–100+) para gráficos y barras. */
export function weekCompliancePercent(week: OrgComplianceWeekCounts): number | null {
    const ratio = weekComplianceRatio(week);
    return ratio == null ? null : Math.round(ratio * 100);
}

export function complianceRatioPercent(completed: number | null, due: number | null): number | null {
    if (completed == null || due == null || due <= 0) return null;
    return (completed / due) * 100;
}

export function sessionsPerClientRatio(row: OrgCompareRow): number | null {
    if (row.sessions_per_client_status !== "value" || row.sessions_per_client == null) return null;
    return row.sessions_per_client;
}