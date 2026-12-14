/**
 * orgSupervisionCopy.ts — Textos de las cifras, la cola y el roster.
 * Contexto: F1-P5b lee F1-CF2-BE. Las bandas son las de PD-DIR-01: por debajo
 * de la mitad es urgente, desde la mitad y por debajo de 80 % es atención.
 * Notas de mantenimiento: un motivo desconocido no llega aquí. El parser lo rechaza.
 * Sin clientes, la primera cifra no dice «Todos tienen entrenador».
 * @author Frontend Team
 * @since 2026-12-03
 */

import type {
    SupervisionCenterMetrics,
    SupervisionCenterRow,
    SupervisionHome,
    SupervisionQueueItem,
    SupervisionReasonCode,
    SupervisionSeverity,
    SupervisionTrainer,
} from "@nexia/shared";
import {
    ORG_HOME_ACTIVE,
    ORG_HOME_ATTENTION,
    ORG_HOME_COMPLIANCE,
    ORG_HOME_IDLE_TEAM_CENTER,
    ORG_HOME_IDLE_TEAM_COMPANY,
    ORG_HOME_SATISFACTION,
    ORG_NO_DATA,
    ORG_NO_NAME,
    ORG_NO_PREVIOUS_PERIOD,
    ORG_NO_SESSION,
    ORG_NO_UPCOMING,
    ORG_QUEUE_YOU,
    ORG_TRAINER_UNASSIGNED,
} from "./organizationPortalPresentation";

/** Misma frontera que el backend: urgente por debajo de 0,50 y despejado desde 0,80. */
const URGENT_ADHERENCE = 0.5;
const CLEAR_ADHERENCE = 0.8;

export type OrgFigureTone = "neutral" | "success" | "warning" | "destructive";

/** Tinte del icono KPI inicio empresa — paridad dashboard entrenador (no gris por defecto). */
export type OrgHomeKpiIconTone = "primary" | "success" | "warning" | "destructive";

export interface OrgFigureTrend {
    arrow: "up" | "down" | null;
    label: string;
}

export interface OrgFigure {
    label: string;
    value: string;
    meta?: string;
    tone: OrgFigureTone;
    /** Flecha solo si el número no es cero. La frase va sin flecha. */
    trend?: OrgFigureTrend;
    /** The digit uses `tone`. Only «Requieren atención». The other three stay in the foreground. */
    paintValue?: boolean;
}

/** Someone works here and nobody holds a client. The week block says so and points at Equipo. */
export function homeTeamIdleCopy(isCenterScope: boolean): string {
    return isCenterScope ? ORG_HOME_IDLE_TEAM_CENTER : ORG_HOME_IDLE_TEAM_COMPANY;
}

const REASON_LABEL: Record<SupervisionReasonCode, string> = {
    NO_PRIMARY: "Sin entrenador",
    NO_UPCOMING_SESSIONS: "Sin sesiones por delante",
    LOW_ADHERENCE: "Cumplimiento bajo",
    FEEDBACK_UNREVIEWED: "Comentario sin revisar",
    LOW_RATING: "Valoración baja",
};

const ROLE_LABEL: Record<string, string> = {
    org_owner: "Administrador",
    org_manager: "Responsable de centro",
    trainer: "Entrenador",
};

export function reasonLabel(code: SupervisionReasonCode): string {
    return REASON_LABEL[code];
}

export function severityTone(severity: SupervisionSeverity): OrgFigureTone {
    return severity === "urgent" ? "destructive" : "warning";
}

export function roleLabel(role: string): string {
    return ROLE_LABEL[role] ?? role;
}

export function formatRatioPercent(ratio: number): string {
    return `${Math.round(ratio * 100)} %`;
}

export function formatSatisfaction(average: number): string {
    return average.toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

const NO_PREVIOUS_PERIOD_TOKEN = "no_previous_period";

/** The API sends a dot. The screen uses a comma, same as the trainer card. */
export function formatSatisfactionTrend(trend: string | undefined): string | undefined {
    if (trend == null || trend === "") return undefined;
    if (trend === NO_PREVIOUS_PERIOD_TOKEN) return ORG_NO_PREVIOUS_PERIOD;
    if (!/^[+-]?\d+(?:\.\d+)?$/.test(trend.trim())) return undefined;
    const value = Number(trend);
    if (!Number.isFinite(value)) return undefined;
    const body = Math.abs(value).toFixed(1).replace(".", ",");
    if (value > 0) return `+${body}`;
    if (value < 0) return `-${body}`;
    return body;
}

export function complianceTone(ratio: number): OrgFigureTone {
    if (ratio < URGENT_ADHERENCE) return "destructive";
    if (ratio < CLEAR_ADHERENCE) return "warning";
    return "success";
}

export function adherenceLabel(
    status: string,
    completed: number,
    due: number,
    ratio: number | null,
): string {
    if (status === "insufficient" || ratio == null) return ORG_NO_DATA;
    return `${completed} de ${due} · ${formatRatioPercent(ratio)}`;
}

function parseCalendarDay(value: string): Date | null {
    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    if (dateOnly) {
        return new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
    }
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function calendarDistance(day: Date, today: Date): number {
    const start = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const other = Date.UTC(day.getFullYear(), day.getMonth(), day.getDate());
    return Math.round((start - other) / 86_400_000);
}

/** Día de calendario. Una fecha futura lejana se escribe, no se cuenta hacia atrás. */
export function relativeDayLabel(value: string | null, today: Date, empty: string): string {
    if (value == null || value.length === 0) return empty;
    const day = parseCalendarDay(value);
    if (day == null) return empty;
    const distance = calendarDistance(day, today);
    if (distance === 0) return "Hoy";
    if (distance === 1) return "Ayer";
    if (distance === -1) return "Mañana";
    if (distance > 1) return `Hace ${distance} días`;
    return day.toLocaleDateString("es-ES", { day: "numeric", month: "short" });
}

export function lastSessionLabel(value: string | null, today: Date): string {
    return relativeDayLabel(value, today, ORG_NO_SESSION);
}

export function nextSessionLabel(value: string | null, today: Date): string {
    return relativeDayLabel(value, today, ORG_NO_UPCOMING);
}

export function personLabel(nombre: string, apellidos: string): string {
    const name = `${nombre} ${apellidos}`.trim();
    return name.length > 0 ? name : ORG_NO_NAME;
}

export type QueueTrainerKind = "unassigned" | "self" | "named";

/** Centro en la cola solo cuando Inicio es el de la empresa y hay más de uno. */
export function homeQueueShowsCenter(isCenterScope: boolean, gymCount: number): boolean {
    return !isCenterScope && gymCount > 1;
}

export function homeQueueColumnIds(showsCenter: boolean): readonly string[] {
    const columns = ["client", "reason", "trainer"];
    if (showsCenter) columns.push("center");
    return columns;
}

export function queueViewerTrainerId(
    trainers: readonly Pick<SupervisionTrainer, "trainer_id" | "user_id">[],
    userId: number | null,
): number | null {
    if (userId == null) return null;
    const match = trainers.find((person) => person.user_id === userId);
    return match?.trainer_id ?? null;
}

export function queueTrainer(
    item: Pick<SupervisionQueueItem, "trainer_id" | "trainer_nombre" | "trainer_apellidos">,
    viewerTrainerId: number | null,
): { label: string; kind: QueueTrainerKind } {
    if (item.trainer_id == null) return { label: ORG_TRAINER_UNASSIGNED, kind: "unassigned" };
    if (viewerTrainerId != null && item.trainer_id === viewerTrainerId) {
        return { label: ORG_QUEUE_YOU, kind: "self" };
    }
    return {
        label: personLabel(item.trainer_nombre ?? "", item.trainer_apellidos ?? ""),
        kind: "named",
    };
}

function datedFact(value: string | null, today: Date): string | null {
    if (value == null || value.length === 0) return null;
    const label = relativeDayLabel(value, today, "");
    return label.length > 0 ? label : null;
}

/** El dato del motivo elegido. Vacío cuando el chip ya dice todo. */
export function queueFactLabel(item: SupervisionQueueItem, today: Date): string | null {
    if (item.code === "NO_UPCOMING_SESSIONS" || item.code === "FEEDBACK_UNREVIEWED") {
        return datedFact(item.since, today);
    }
    if (item.code === "LOW_ADHERENCE") {
        if (item.adherence_completed == null || item.adherence_due == null || item.adherence_due === 0) {
            return null;
        }
        return `${item.adherence_completed} de ${item.adherence_due}`;
    }
    if (item.code === "LOW_RATING") {
        if (item.open_rating == null) return null;
        const when = datedFact(item.since, today);
        return when ? `${item.open_rating} · ${when}` : String(item.open_rating);
    }
    return null;
}

export function queueRowLabel(item: SupervisionQueueItem): string {
    return `${personLabel(item.nombre, item.apellidos)}, ${reasonLabel(item.code)}`;
}

export function countMeta(count: number, singular: string, plural: string): string {
    return `${count} ${count === 1 ? singular : plural}`;
}

export interface SupervisionMetricFigure {
    value: string;
    tone: OrgFigureTone;
}

/** PD-DIR-01: atención 0 = success; urgente = destructive; resto = warning. */
export function supervisionAttentionTone(attentionCount: number, hasUrgentReason: boolean): OrgFigureTone {
    if (attentionCount === 0) return "success";
    return hasUrgentReason ? "destructive" : "warning";
}

export function supervisionAttentionUrgentFromHome(home: SupervisionHome): boolean {
    return home.without_trainer_count > 0 || home.queue.some((item) => item.severity === "urgent");
}

/** En fila por centro no hay cola en el payload: sin entrenador cuenta como urgente. */
export function supervisionAttentionUrgentFromCenter(
    metrics: Pick<SupervisionCenterMetrics, "without_trainer_count">,
): boolean {
    return metrics.without_trainer_count > 0;
}

export function supervisionAttentionFigure(
    attentionCount: number,
    hasUrgentReason: boolean,
): SupervisionMetricFigure {
    return {
        value: String(attentionCount),
        tone: supervisionAttentionTone(attentionCount, hasUrgentReason),
    };
}

/**
 * La tabla de centros no tiene el motivo de cada persona. Dice el único
 * hecho que sí trae la fila: cuántos no tienen entrenador.
 */
export function centerAttentionCell(
    metrics: Pick<SupervisionCenterMetrics, "attention_count" | "without_trainer_count">,
): SupervisionMetricFigure {
    const attention = metrics.attention_count;
    const withoutTrainer = metrics.without_trainer_count;
    if (attention <= 0) {
        return { value: "0", tone: "neutral" };
    }
    if (withoutTrainer > 0 && withoutTrainer >= attention) {
        return {
            value: countMeta(attention, "sin entrenador", "sin entrenador"),
            tone: "destructive",
        };
    }
    if (withoutTrainer > 0) {
        return {
            value: `${attention} · ${countMeta(withoutTrainer, "sin entrenador", "sin entrenador")}`,
            tone: "destructive",
        };
    }
    return { value: String(attention), tone: "warning" };
}

export function supervisionActiveClientsFigure(activeClients: number): SupervisionMetricFigure {
    return { value: String(activeClients), tone: "neutral" };
}

export function supervisionComplianceFigure(
    metrics: Pick<
        SupervisionCenterMetrics,
        "compliance_status" | "compliance_ratio" | "compliance_completed" | "compliance_due"
    >,
    options?: { emptyLabel?: string; tableInsufficient?: boolean },
): SupervisionMetricFigure {
    const emptyLabel = options?.emptyLabel ?? ORG_NO_DATA;
    if (metrics.compliance_status === "insufficient" || metrics.compliance_ratio == null) {
        const value =
            options?.tableInsufficient === true
                ? adherenceLabel(
                      "insufficient",
                      metrics.compliance_completed,
                      metrics.compliance_due,
                      null,
                  )
                : emptyLabel;
        return { value, tone: "neutral" };
    }
    return {
        value: formatRatioPercent(metrics.compliance_ratio),
        tone: complianceTone(metrics.compliance_ratio),
    };
}

export function supervisionSatisfactionFigure(
    metrics: Pick<SupervisionCenterMetrics, "satisfaction_count" | "satisfaction_average">,
    emptyLabel: string = ORG_NO_DATA,
): SupervisionMetricFigure {
    if (metrics.satisfaction_count === 0 || metrics.satisfaction_average == null) {
        return { value: emptyLabel, tone: "neutral" };
    }
    return { value: formatSatisfaction(metrics.satisfaction_average), tone: "neutral" };
}

export function centerRowMetricFigures(row: SupervisionCenterRow) {
    const urgent = supervisionAttentionUrgentFromCenter(row);
    return {
        clients: supervisionActiveClientsFigure(row.active_clients),
        attention: supervisionAttentionFigure(row.attention_count, urgent),
        compliance: supervisionComplianceFigure(row),
        satisfaction: supervisionSatisfactionFigure(row),
    };
}

/**
 * Color del icono por posición en la fila (misma idea que `color` en KPICard entrenador).
 * 0 atención: semántico PD-DIR-01 · 1 clientes: primary · 2 cumplimiento: semántico si hay dato · 3 satisfacción: primary.
 */
export function orgHomeKpiIconTone(slotIndex: number, metricTone: OrgFigureTone): OrgHomeKpiIconTone {
    if (slotIndex === 0) {
        if (metricTone === "neutral") return "primary";
        return metricTone;
    }
    if (slotIndex === 2 && metricTone !== "neutral") {
        return metricTone;
    }
    return "primary";
}

/** Punto distinto de cero. Un cero real y la frase no son flecha. */
export function orgHomeArrow(raw: string | undefined): OrgFigureTrend | undefined {
    const label = formatSatisfactionTrend(raw);
    if (label == null || label === ORG_NO_PREVIOUS_PERIOD) return undefined;
    const value = Number(String(raw).trim());
    if (!Number.isFinite(value) || value === 0) return undefined;
    return { arrow: value > 0 ? "up" : "down", label };
}

/** Personas, sin decimal. */
export function orgHomeCountArrow(raw: string | undefined): OrgFigureTrend | undefined {
    if (raw == null || !/^[+-]?\d+$/.test(raw.trim())) return undefined;
    const value = Number(raw);
    if (!Number.isFinite(value) || value === 0) return undefined;
    return {
        arrow: value > 0 ? "up" : "down",
        label: value > 0 ? `+${value}` : String(value),
    };
}

export function orgHomeSentence(raw: string | undefined): OrgFigureTrend | undefined {
    if (formatSatisfactionTrend(raw) !== ORG_NO_PREVIOUS_PERIOD) return undefined;
    return { arrow: null, label: ORG_NO_PREVIOUS_PERIOD };
}

function satisfactionMeta(home: SupervisionHome): string | undefined {
    if (formatSatisfactionTrend(home.satisfaction_trend) === ORG_NO_PREVIOUS_PERIOD) {
        return ORG_NO_PREVIOUS_PERIOD;
    }
    if (home.satisfaction_average == null) {
        return home.satisfaction_count === 0 ? "Sin valoraciones del atleta" : undefined;
    }
    return countMeta(home.satisfaction_count, "valoración", "valoraciones");
}

/** Si `gymCountMeta` es null (p. ej. ámbito centro), no se muestra «N centros». */
export function homeFigures(home: SupervisionHome, gymCountMeta: number | null): OrgFigure[] {
    const urgent = supervisionAttentionUrgentFromHome(home);
    const attention = supervisionAttentionFigure(home.attention_count, urgent);
    const compliance = supervisionComplianceFigure(home, { emptyLabel: ORG_NO_DATA });
    const satisfaction = supervisionSatisfactionFigure(home);
    return [
        {
            label: ORG_HOME_ATTENTION,
            value: attention.value,
            paintValue: true,
            meta:
                home.active_clients === 0
                    ? undefined
                    : home.without_trainer_count === 0
                      ? "Todos tienen entrenador"
                      : countMeta(home.without_trainer_count, "sin entrenador", "sin entrenador"),
            tone: attention.tone,
        },
        {
            label: ORG_HOME_ACTIVE,
            value: String(home.active_clients),
            meta:
                gymCountMeta != null && gymCountMeta > 1
                    ? countMeta(gymCountMeta, "centro", "centros")
                    : undefined,
            tone: "neutral",
            trend: orgHomeCountArrow(home.client_net),
        },
        {
            label: ORG_HOME_COMPLIANCE,
            value: compliance.value,
            meta:
                home.compliance_status === "insufficient" || home.compliance_ratio == null
                    ? "Hacen falta 4 sesiones ya vencidas"
                    : `${home.compliance_completed} de ${home.compliance_due}`,
            tone: compliance.tone,
            trend: orgHomeArrow(home.compliance_trend) ?? orgHomeSentence(home.compliance_trend),
        },
        {
            label: ORG_HOME_SATISFACTION,
            value: satisfaction.value,
            meta: satisfactionMeta(home),
            tone: satisfaction.tone,
            trend: orgHomeArrow(home.satisfaction_trend),
        },
    ];
}
