/**
 * orgSupervisionCopy.ts — Textos de las cifras, la cola y el roster.
 * Contexto: F1-P5b lee F1-CF2-BE. Las bandas son las de PD-DIR-01: por debajo
 * de la mitad es urgente, desde la mitad y por debajo de 80 % es atención.
 * Notas de mantenimiento: un motivo desconocido no llega aquí. El parser lo rechaza.
 * Sin clientes, la primera cifra no dice «Todos tienen entrenador».
 * @author Frontend Team
 * @since 2026-12-03
 */

import type { SupervisionHome, SupervisionReasonCode, SupervisionSeverity } from "@nexia/shared";
import {
    ORG_HOME_ACTIVE,
    ORG_HOME_ATTENTION,
    ORG_HOME_COMPLIANCE,
    ORG_HOME_SATISFACTION,
    ORG_NO_DATA,
    ORG_NO_NAME,
    ORG_NO_SESSION,
    ORG_NO_UPCOMING,
} from "./organizationPortalPresentation";

/** Misma frontera que el backend: urgente por debajo de 0,50 y despejado desde 0,80. */
const URGENT_ADHERENCE = 0.5;
const CLEAR_ADHERENCE = 0.8;

export type OrgFigureTone = "neutral" | "success" | "warning" | "destructive";

export interface OrgFigure {
    label: string;
    value: string;
    meta?: string;
    tone: OrgFigureTone;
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

export function countMeta(count: number, singular: string, plural: string): string {
    return `${count} ${count === 1 ? singular : plural}`;
}

/** Si `gymCountMeta` es null (p. ej. ámbito centro), no se muestra «N centros». */
export function homeFigures(home: SupervisionHome, gymCountMeta: number | null): OrgFigure[] {
    const urgent =
        home.without_trainer_count > 0 || home.queue.some((item) => item.severity === "urgent");
    const attentionTone: OrgFigureTone =
        home.attention_count === 0 ? "success" : urgent ? "destructive" : "warning";
    const compliance =
        home.compliance_status === "insufficient" || home.compliance_ratio == null
            ? { value: ORG_NO_DATA, meta: "Hacen falta 4 sesiones ya vencidas", tone: "neutral" as const }
            : {
                  value: formatRatioPercent(home.compliance_ratio),
                  meta: `${home.compliance_completed} de ${home.compliance_due}`,
                  tone: complianceTone(home.compliance_ratio),
              };
    const satisfaction =
        home.satisfaction_count === 0 || home.satisfaction_average == null
            ? { value: ORG_NO_DATA, meta: "Sin valoraciones del atleta", tone: "neutral" as const }
            : {
                  value: formatSatisfaction(home.satisfaction_average),
                  meta: countMeta(home.satisfaction_count, "valoración", "valoraciones"),
                  tone: "neutral" as const,
              };
    return [
        {
            label: ORG_HOME_ATTENTION,
            value: String(home.attention_count),
            meta:
                home.active_clients === 0
                    ? undefined
                    : home.without_trainer_count === 0
                      ? "Todos tienen entrenador"
                      : countMeta(home.without_trainer_count, "sin entrenador", "sin entrenador"),
            tone: attentionTone,
        },
        {
            label: ORG_HOME_ACTIVE,
            value: String(home.active_clients),
            meta:
                gymCountMeta != null && gymCountMeta > 1
                    ? countMeta(gymCountMeta, "centro", "centros")
                    : undefined,
            tone: "neutral",
        },
        { label: ORG_HOME_COMPLIANCE, ...compliance },
        { label: ORG_HOME_SATISFACTION, ...satisfaction },
    ];
}
