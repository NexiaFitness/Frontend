/**
 * orgStatisticsCopy.ts — KPIs y textos de Estadísticas (spec 19 §3.1–3.3).
 */

import { portfolioMonthMovementCaption } from "@nexia/shared";
import type { OrgEvolution, OrgPortfolio } from "@nexia/shared";
import { LEAVE_REASON_OPTIONS } from "@/components/clients/clientLeavePresentation";
import { ORG_NO_DATA, ORG_NO_PREVIOUS_PERIOD } from "./organizationPortalPresentation";
import type { EvolutionFigure } from "./orgEvolutionCopy";
import { formatRatioPercent, formatSatisfaction, formatSatisfactionTrend } from "./orgSupervisionCopy";
import { ORG_WINDOW_COMPLIANCE, ORG_WINDOW_SATISFACTION } from "./orgWindowCopy";
import { windowDayLabel } from "./orgWindowCopy";

export const ORG_STAT_ACTIVE = "Clientes activos";
export const ORG_STAT_RETENTION = "Retención";
export const ORG_STAT_HISTORY_SINCE = "Datos desde";
export const ORG_STAT_RETENTION_FOLLOW_COMPANY = "Siguen en la empresa";
export const ORG_STAT_RETENTION_FOLLOW_TRAINER = "Siguen con el mismo entrenador";
export const ORG_STAT_LOW_RATINGS = "Valoraciones bajas sin seguimiento";
export const ORG_STAT_COMPLIANCE_CENTERS =
    "Una línea por centro. La satisfacción del periodo está en las tarjetas y en la tabla.";
export const ORG_STAT_COMPLIANCE_TRAINERS =
    "Una línea por entrenador. Orden alfabético, sin ranking visual. Donde la semana no llega a 4 sesiones planificadas en la cartera de ese día, la línea se corta; el cumplimiento del periodo sigue en la tabla.";
export const ORG_STAT_TEAM_CONTROL =
    "Ves quién mantiene mejor la cartera: satisfacción, cumplimiento y retención. No es un podio; es control operativo del equipo.";

const UNKNOWN_LEAVE = "Sin motivo";

const LEAVE_LABELS = new Map(LEAVE_REASON_OPTIONS.map((row) => [row.value, row.label]));

export function leaveReasonLabel(reason: string): string {
    if (reason === "unknown") return UNKNOWN_LEAVE;
    return LEAVE_LABELS.get(reason as (typeof LEAVE_REASON_OPTIONS)[number]["value"]) ?? reason;
}

export function historySinceNote(
    portfolio: OrgPortfolio | undefined,
    compareStart: string | undefined,
): string | null {
    const since = portfolio?.history_since ?? compareStart;
    if (since == null) return null;
    if (portfolio != null && portfolio.start >= since) return null;
    return `${ORG_STAT_HISTORY_SINCE} ${windowDayLabel(since)}`;
}

export function portfolioKpiFigures(
    portfolio: OrgPortfolio,
    evolution: OrgEvolution,
): EvolutionFigure[] {
    return [
        activeFigure(portfolio),
        retentionFigure(portfolio),
        complianceFigure(evolution),
        satisfactionFigure(evolution),
    ];
}

function activeFigure(portfolio: OrgPortfolio): EvolutionFigure {
    const startLabel =
        portfolio.active_at_start === 1
            ? "1 al empezar"
            : `${portfolio.active_at_start} al empezar`;
    const paused =
        portfolio.paused_at_end > 0
            ? portfolio.paused_at_end === 1
                ? "1 en pausa"
                : `${portfolio.paused_at_end} en pausa`
            : null;
    const net = portfolio.months.reduce(
        (sum, month) => sum + month.joined + month.reactivated - month.left,
        0,
    );
    const netLabel = net > 0 ? `+${net} netos` : net < 0 ? `${net} netos` : undefined;
    return {
        label: ORG_STAT_ACTIVE,
        value: String(portfolio.active_at_end),
        meta: [startLabel, paused].filter((part) => part != null).join(" · "),
        caption: netLabel,
    };
}

function retentionFigure(portfolio: OrgPortfolio): EvolutionFigure {
    const { retention } = portfolio;
    if (retention.status === "no_history" && portfolio.history_since != null) {
        return {
            label: ORG_STAT_RETENTION,
            value: ORG_NO_DATA,
            meta: `${ORG_STAT_HISTORY_SINCE} ${windowDayLabel(portfolio.history_since)}`,
        };
    }
    if (retention.status !== "value" || retention.ratio == null || retention.base == null) {
        return {
            label: ORG_STAT_RETENTION,
            value: ORG_NO_DATA,
            caption: retentionCaption(retention.delta_points, portfolio.compares),
        };
    }
    const detail =
        retention.retained != null
            ? `${retention.retained} de ${retention.base} siguen`
            : undefined;
    return {
        label: ORG_STAT_RETENTION,
        value: formatRatioPercent(retention.ratio),
        meta: detail,
        caption: retentionCaption(retention.delta_points, portfolio.compares),
    };
}

function retentionCaption(delta: string, compares: boolean): string | undefined {
    if (!compares || delta === "") return undefined;
    const text = formatSatisfactionTrend(delta);
    if (text == null || text === ORG_NO_PREVIOUS_PERIOD) return text;
    return `${text} puntos`;
}

function complianceFigure(row: OrgEvolution): EvolutionFigure {
    if (
        row.compliance_status !== "value" ||
        row.compliance_completed == null ||
        row.compliance_due == null ||
        row.compliance_due === 0
    ) {
        return {
            label: ORG_WINDOW_COMPLIANCE,
            value: ORG_NO_DATA,
            caption: evolutionDelta(row, row.compliance_delta, true),
        };
    }
    return {
        label: ORG_WINDOW_COMPLIANCE,
        value: formatRatioPercent(row.compliance_completed / row.compliance_due),
        meta: "sesiones hechas sobre programadas",
        caption: evolutionDelta(row, row.compliance_delta, true),
    };
}

function satisfactionFigure(row: OrgEvolution): EvolutionFigure {
    if (row.satisfaction_average == null) {
        return {
            label: ORG_WINDOW_SATISFACTION,
            value: ORG_NO_DATA,
            caption: evolutionDelta(row, row.satisfaction_delta, false),
        };
    }
    const count = row.satisfaction_count ?? 0;
    return {
        label: ORG_WINDOW_SATISFACTION,
        value: formatSatisfaction(row.satisfaction_average),
        meta: count === 1 ? "1 valoración" : `${count} valoraciones`,
        caption: evolutionDelta(row, row.satisfaction_delta, false),
    };
}

function evolutionDelta(row: OrgEvolution, delta: string, points: boolean): string | undefined {
    if (!row.compares || delta === "") return undefined;
    const text = formatSatisfactionTrend(delta);
    if (text == null) return undefined;
    if (text === ORG_NO_PREVIOUS_PERIOD || !points) return text;
    return `${text} puntos`;
}

export function formatMedianDays(median: OrgPortfolio["median_tenure_days"]): string {
    if (median.status !== "value" || median.median == null) return ORG_NO_DATA;
    const months = median.median / 30.4;
    return `${months.toLocaleString("es-ES", { maximumFractionDigits: 1 })} meses`;
}

export function formatMedianCount(median: OrgPortfolio["first_session_median_days"]): string {
    if (median.status !== "value" || median.median == null) return ORG_NO_DATA;
    const days = Math.round(median.median);
    return days === 1 ? "1 día" : `${days} días`;
}

export function formatMedianHours(median: OrgPortfolio["feedback_response_median_hours"]): string {
    if (median.status !== "value" || median.median == null) return ORG_NO_DATA;
    const days = median.median / 24;
    if (days >= 1) {
        return `${days.toLocaleString("es-ES", { maximumFractionDigits: 1 })} días`;
    }
    const hours = median.median;
    return `${hours.toLocaleString("es-ES", { maximumFractionDigits: 1 })} h`;
}

export function monthMovementTotal(portfolio: OrgPortfolio): string {
    return portfolioMonthMovementCaption(portfolio.months);
}