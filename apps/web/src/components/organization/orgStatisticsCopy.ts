/**
 * orgStatisticsCopy.ts — Tarjetas y textos de Estadísticas (spec 19 §3.1–3.3).
 * Contexto: cada cifra dice de dónde sale. Si falta el periodo anterior no se escribe nada.
 * Notas de mantenimiento: los clientes del inicio salen de client_change, no de active_at_start.
 * @author Frontend Team
 * @since 2026-12-15
 */

import {
    clientChangeBreakdown,
    clientChangeHasMovement,
    isStillAhead,
    portfolioMonthMovementCaption,
    portfolioMonthMovementParts,
    recordCoversFrom,
    trainerRetentionFrom,
} from "@nexia/shared";
import type { OrgEvolution, OrgPortfolio, OrgPortfolioMedian } from "@nexia/shared";
import { LEAVE_REASON_OPTIONS } from "@/components/clients/clientLeavePresentation";
import { ORG_NO_DATA, ORG_NO_PREVIOUS_PERIOD } from "./organizationPortalPresentation";
import type { EvolutionFigure } from "./orgEvolutionCopy";
import { ORG_COMPARE_TRAINER_RETENTION, complianceValueTone, satisfactionValueTone } from "./orgCompareCopy";
import { formatRatioPercent, formatSatisfaction, formatSatisfactionTrend } from "./orgSupervisionCopy";
import { ORG_WINDOW_COMPLIANCE, ORG_WINDOW_SATISFACTION, windowDayLabel } from "./orgWindowCopy";

export const ORG_STAT_ACTIVE = "Clientes activos";
export const ORG_STAT_RETENTION = "Retención";
export const ORG_STAT_NOT_YET = "Aún no se puede calcular";
export const ORG_STAT_QUEUE_LINK = "Ver lo pendiente de hoy";
export const ORG_STAT_UNFILTERED_CENTERS = "Todos los centros, sin aplicar el filtro";
export const ORG_STAT_UNFILTERED_TRAINERS = "Todos los entrenadores, sin aplicar el filtro";
export const ORG_STAT_MOVEMENT = "Altas y bajas";
export const ORG_STAT_LEAVE_REASONS = "Motivos de baja";
export const ORG_STAT_CARE = "Atención al cliente";
export const ORG_STAT_SEE_CLIENTS = "Ver clientes";
export const ORG_STAT_SEE_ATTENTION = "Ver quién requiere atención";

const DAYS_PER_MONTH = 30.4;
const HOURS_PER_DAY = 24;
const RETENTION_SPAN = "Con periodos de 3 meses o más";
const RETENTION_FEW = "Hacen falta al menos 5 clientes al empezar";
const COMPLIANCE_FEW = "Menos de 4 sesiones previstas";
const SATISFACTION_FEW = "Menos de 4 valoraciones";
const UNKNOWN_LEAVE = "Sin motivo";
const LEAVE_LABELS = new Map<string, string>(LEAVE_REASON_OPTIONS.map((row) => [row.value, row.label]));

export interface CareFigure {
    label: string;
    value: string;
    meta: string;
}

export function inactive14Label(count: number): string {
    return count === 1
        ? "1 cliente lleva 14 días sin entrenar"
        : `${count} clientes llevan 14 días sin entrenar`;
}

export function withoutTrainerLabel(count: number): string {
    return count === 1 ? "1 cliente sin entrenador" : `${count} clientes sin entrenador`;
}

export function leaveReasonLabel(reason: string): string {
    return reason === "unknown" ? UNKNOWN_LEAVE : (LEAVE_LABELS.get(reason) ?? reason);
}

function recordSince(portfolio: OrgPortfolio): string | null {
    const day = portfolio.history_since == null ? null : windowDayLabel(portfolio.history_since, false);
    return day == null ? null : `Registramos altas y bajas desde el ${day}`;
}

export function portfolioKpiFigures(
    portfolio: OrgPortfolio,
    evolution: OrgEvolution,
    byTrainer = false,
): EvolutionFigure[] {
    return [
        activeFigure(portfolio),
        complianceFigure(evolution),
        satisfactionFigure(evolution),
        retentionFigure(portfolio, byTrainer),
    ];
}

function activeFigure(portfolio: OrgPortfolio): EvolutionFigure {
    const change = portfolio.client_change;
    const start = change?.at_start == null ? null : `${change.at_start} al inicio del periodo`;
    const paused = portfolio.paused_at_end > 0 ? `${portfolio.paused_at_end} en pausa` : null;
    return {
        label: ORG_STAT_ACTIVE,
        value: String(portfolio.active_at_end),
        meta: [start, paused].filter((part) => part != null).join(" · ") || undefined,
        caption: clientChangeBreakdown(change) ?? undefined,
    };
}

/** El primer día posible. No es una promesa: además hace falta el mínimo de clientes. */
function retentionFrom(portfolio: OrgPortfolio, byTrainer: boolean): Pick<EvolutionFigure, "meta" | "caption"> | null {
    const { range, history_since: since, end } = portfolio;
    const day = byTrainer ? trainerRetentionFrom(range, since) : recordCoversFrom(range, since);
    if (!isStillAhead(day, end)) return null;
    return {
        meta: `A partir del ${windowDayLabel(day)}`,
        caption: byTrainer && range === "28d" ? RETENTION_SPAN : undefined,
    };
}

function retentionFigure(portfolio: OrgPortfolio, byTrainer: boolean): EvolutionFigure {
    const { retention } = portfolio;
    if (retention.status !== "value" || retention.ratio == null || retention.base == null) {
        const few = byTrainer ? ORG_COMPARE_TRAINER_RETENTION : RETENTION_FEW;
        const from = retentionFrom(portfolio, byTrainer);
        if (from != null) return { label: ORG_STAT_RETENTION, value: "—", ...from };
        return {
            label: ORG_STAT_RETENTION,
            value: "—",
            meta: ORG_STAT_NOT_YET,
            caption: (retention.status === "no_history" ? recordSince(portfolio) : few) ?? undefined,
        };
    }
    return {
        label: ORG_STAT_RETENTION,
        value: formatRatioPercent(retention.ratio),
        meta:
            retention.retained == null
                ? undefined
                : `Siguen ${retention.retained} de los ${retention.base} que había`,
        caption: change(portfolio.compares, retention.delta_points, " puntos"),
    };
}

function complianceFigure(row: OrgEvolution): EvolutionFigure {
    const { compliance_completed: completed, compliance_due: due } = row;
    if (row.compliance_status !== "value" || completed == null || due == null || due === 0) {
        return { label: ORG_WINDOW_COMPLIANCE, value: ORG_NO_DATA, meta: COMPLIANCE_FEW };
    }
    return {
        label: ORG_WINDOW_COMPLIANCE,
        value: formatRatioPercent(completed / due),
        meta: `${completed} de ${due} sesiones previstas`,
        caption: change(row.compares, row.compliance_delta, " puntos"),
        tone: complianceValueTone(completed, due),
    };
}

function satisfactionFigure(row: OrgEvolution): EvolutionFigure {
    if (row.satisfaction_average == null) {
        return { label: ORG_WINDOW_SATISFACTION, value: ORG_NO_DATA, meta: SATISFACTION_FEW };
    }
    const count = row.satisfaction_count ?? 0;
    return {
        label: ORG_WINDOW_SATISFACTION,
        value: formatSatisfaction(row.satisfaction_average),
        meta: `Sobre 5 · ${count} ${count === 1 ? "valoración" : "valoraciones"}`,
        caption: change(row.compares, row.satisfaction_delta, ""),
        tone: satisfactionValueTone(row.satisfaction_average),
    };
}

function change(compares: boolean, delta: string, unit: string): string | undefined {
    if (!compares) return undefined;
    const text = formatSatisfactionTrend(delta);
    if (text == null || text === ORG_NO_PREVIOUS_PERIOD) return undefined;
    return `${text}${unit} frente al periodo anterior`;
}

/** Sin altas, bajas ni otro cambio, el bloque entero es esta línea. */
export function quietMovementLine(portfolio: OrgPortfolio): string | null {
    const moved =
        portfolioMonthMovementParts(portfolio.months).length > 0 ||
        clientChangeHasMovement(portfolio.client_change);
    if (moved) return null;
    const unknown = portfolio.client_change?.status === "no_history";
    return (unknown ? recordSince(portfolio) : null) ?? portfolioMonthMovementCaption(portfolio.months);
}

function decimal(value: number): string {
    return value.toLocaleString("es-ES", { maximumFractionDigits: 1 });
}

function days(value: number): string {
    const rounded = Math.round(value);
    return rounded === 1 ? "1 día" : `${rounded} días`;
}

function months(value: number): string {
    if (value < DAYS_PER_MONTH) return days(value);
    const text = decimal(value / DAYS_PER_MONTH);
    return text === "1" ? "1 mes" : `${text} meses`;
}

export function formatHours(value: number): string {
    return value >= HOURS_PER_DAY ? days(value / HOURS_PER_DAY) : `${decimal(value)} h`;
}

function median(row: OrgPortfolioMedian): number | null {
    return row.status === "value" ? row.median : null;
}

/** Solo las que ya se pueden calcular. Una mediana se explica: la mitad queda a cada lado. */
export function careFigures(portfolio: OrgPortfolio): CareFigure[] {
    const first = median(portfolio.first_session_median_days);
    const reply = median(portfolio.feedback_response_median_hours);
    const tenure = median(portfolio.median_tenure_days);
    const figures: CareFigure[] = [];
    if (first != null) {
        const label = "Del alta a la primera sesión";
        const value = days(first);
        figures.push(
            Math.round(first) === 0
                ? { label, value: "Mismo día", meta: "La mitad entrena el día que se da de alta" }
                : { label, value, meta: `La mitad tarda ${value} o menos` },
        );
    }
    if (reply != null) {
        const value = formatHours(reply);
        figures.push({ label: "Tiempo en responder comentarios", value, meta: `La mitad se responde en ${value} o menos` });
    }
    if (tenure != null) {
        const value = months(tenure);
        figures.push({ label: "Tiempo como cliente", value, meta: `La mitad lleva ${value} o más` });
    }
    return figures;
}
