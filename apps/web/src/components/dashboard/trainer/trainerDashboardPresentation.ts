/**
 * trainerDashboardPresentation.ts — Dashboard entrenador (/dashboard) premium.
 *
 * Reutiliza techo atleta (NEXIA_PORTAL_*, ATHLETE_*, glass). Mobile-first + desktop.
 * Doc: DESIGN_PREMIUM.md (raíz)
 */

import { cn } from "@/lib/utils";
import { WARNING_NOTICE_SURFACE_CLASS } from "@/components/ui/feedback/alertPresentation";
import {
    NEXIA_PORTAL_CARD_DESCRIPTION,
    NEXIA_PORTAL_CARD_TITLE,
    NEXIA_PORTAL_GREETING_H1,
    NEXIA_PORTAL_GREETING_NAME,
    NEXIA_PORTAL_GREETING_SUBTITLE,
    NEXIA_PORTAL_PAGE_EYEBROW,
} from "@/components/athlete/account/athleteSettingsPresentation";
import {
    ATHLETE_EMPTY_STATE_DESCRIPTION,
    ATHLETE_EMPTY_STATE_TITLE,
} from "@/components/athlete/empty/athleteEmptyStatePresentation";
import { NEXIA_GLASS_CARD, NEXIA_GLASS_CARD_DESKTOP } from "@/components/ui/surface/glassSurfacePresentation";
import {
    PLATFORM_PAGE_SHELL,
    PLATFORM_SECTION_LABEL,
} from "@/components/ui/surface/platformPremiumPresentation";

export const TRAINER_DASHBOARD_COPY = {
    alertsTitle: "Requiere atención",
    todayTitle: "Hoy",
    clientsTitle: "Mis clientes",
    clientsHint: "Barra = adherencia al plan · Cara = satisfacción post-sesión",
    activityTitle: "Actividad reciente",
    billingTitle: "Facturación",
    billingEmpty: "Todavía no hay datos de cobros.",
    noPreviousPeriod: "Sin periodo anterior",
    window28: "28 días",
    noPeriodData: "Sin datos",
    viewAll: "Ver todas",
    viewAllClients: "Ver todos",
    viewSchedule: "Ver agenda completa",
    viewAgenda: "Ver agenda",
    viewSessions: "Ver sesiones",
    newAppointment: "Nueva cita",
    noAlerts: "No hay alertas en este momento",
    noSessionsToday: "No tienes sesiones programadas hoy.",
    noTrainingSessionsToday: "No hay sesiones de entrenamiento hoy.",
    noTodayItems: "No hay sesiones ni citas hoy.",
    viewMoreActivity: "Ver más",
    noClients: "No tienes clientes aún",
    noActivity: "Sin actividad de clientes esta semana",
    statsError: "No se pudieron cargar las estadísticas. Intenta recargar la página.",
} as const;

export const TRAINER_DASHBOARD_PAGE = cn(
    PLATFORM_PAGE_SHELL,
    "relative pb-10 lg:pb-12",
);

export const TRAINER_DASHBOARD_GLOW =
    "pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.14),transparent_72%)]";

export const TRAINER_DASHBOARD_STACK = "relative space-y-5 sm:space-y-6 lg:space-y-8";

export const TRAINER_DASHBOARD_GREETING_WRAP = "space-y-4";

export { KPI_CARD_GRID as TRAINER_DASHBOARD_KPI_GRID } from "@/components/ui/cards/kpiCardPresentation";

export const TRAINER_DASHBOARD_LAYOUT = "flex flex-col gap-5 lg:flex-row lg:gap-8";

export const TRAINER_DASHBOARD_MAIN = "flex min-w-0 flex-1 flex-col gap-5 lg:w-[68%] lg:gap-8";

export const TRAINER_DASHBOARD_ASIDE = "flex min-w-0 flex-col gap-5 lg:w-[32%] lg:gap-8";

/**
 * Un solo árbol: el DOM sigue el orden móvil. En lg+ la rejilla recoloca
 * KPI arriba y recupera las dos columnas de escritorio.
 */
export const TRAINER_DASHBOARD_HOME = cn(
    "flex flex-col gap-5 sm:gap-6",
    "lg:grid lg:grid-cols-[68fr_32fr] lg:items-stretch lg:gap-8",
);

export const TRAINER_DASHBOARD_HOME_KPI = "lg:col-span-2 lg:row-start-1";

export const TRAINER_DASHBOARD_HOME_ALERTS = "min-w-0 lg:col-start-1 lg:row-start-2";

export const TRAINER_DASHBOARD_HOME_ACTIVITY = "min-w-0 lg:col-start-2 lg:row-start-2";

export const TRAINER_DASHBOARD_HOME_TODAY =
    "min-w-0 lg:col-start-1 lg:row-start-3 lg:row-span-2";

export const TRAINER_DASHBOARD_HOME_CLIENTS = "min-w-0 lg:col-start-2 lg:row-start-3";

export const TRAINER_DASHBOARD_HOME_BILLING = "min-w-0 lg:col-start-2 lg:row-start-4";

export const TRAINER_DASHBOARD_HOME_ERROR = "lg:col-span-2 lg:row-start-5";

/** Fila emparejada alertas + actividad — misma altura en desktop (lg+). */
export const TRAINER_DASHBOARD_PAIR_ROW = cn(
    "grid grid-cols-1 gap-5",
    "lg:grid-cols-[68fr_32fr] lg:items-stretch lg:gap-8",
);

export const TRAINER_DASHBOARD_WIDGET = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative overflow-hidden p-4 pt-5 sm:p-5",
);

/** Widget en fila emparejada: igualar alto solo cuando hay contenido en el vecino (lg+). */
export const TRAINER_DASHBOARD_WIDGET_STRETCH = cn(
    TRAINER_DASHBOARD_WIDGET,
    "flex min-h-0 flex-col lg:h-full",
);

export const TRAINER_DASHBOARD_WIDGET_BODY = "flex min-h-0 flex-1 flex-col";

export const TRAINER_DASHBOARD_EMPTY_TITLE = ATHLETE_EMPTY_STATE_TITLE;

export const TRAINER_DASHBOARD_EMPTY_BODY = ATHLETE_EMPTY_STATE_DESCRIPTION;

/** Vacío compacto (1–2 líneas) — sin min-height ni flex-1 que infle la card. */
export const TRAINER_DASHBOARD_WIDGET_EMPTY_INLINE = cn(
    TRAINER_DASHBOARD_EMPTY_BODY,
    "mt-0 py-2 text-center sm:py-3",
);

export const TRAINER_DASHBOARD_WIDGET_HEADER = "mb-3 flex min-h-10 items-center justify-between gap-3";

export const TRAINER_DASHBOARD_WIDGET_TITLE_ROW = "flex min-w-0 items-center gap-2";

export const TRAINER_DASHBOARD_WIDGET_TITLE = NEXIA_PORTAL_CARD_TITLE;

export const TRAINER_DASHBOARD_WIDGET_EYEBROW = cn(NEXIA_PORTAL_PAGE_EYEBROW, "mb-3 block");

export const TRAINER_DASHBOARD_WIDGET_HINT = cn(
    PLATFORM_SECTION_LABEL,
    "mb-4 block normal-case tracking-normal text-muted-foreground/70",
);

export const TRAINER_DASHBOARD_COUNT_BADGE = cn(
    "inline-flex shrink-0 items-center rounded-full border border-primary/25 bg-primary/10",
    "px-2.5 py-0.5 text-xs font-semibold tabular-nums text-primary",
);

export const TRAINER_DASHBOARD_ALERT_COUNT_BADGE = cn(
    "inline-flex shrink-0 items-center rounded-full border border-destructive/25 bg-destructive/10",
    "px-2.5 py-0.5 text-xs font-semibold tabular-nums text-destructive",
);

export {
    KPI_CARD_BODY as TRAINER_DASHBOARD_KPI_BODY,
    KPI_CARD_ICON as TRAINER_DASHBOARD_KPI_ICON,
    KPI_CARD_ICON_WRAP as TRAINER_DASHBOARD_KPI_ICON_WRAP,
    KPI_CARD_LABEL as TRAINER_DASHBOARD_KPI_LABEL,
    KPI_CARD_SHELL_HOVER as TRAINER_DASHBOARD_KPI_CARD,
    KPI_CARD_TEXT_STACK as TRAINER_DASHBOARD_KPI_TEXT_STACK,
    KPI_CARD_VALUE as TRAINER_DASHBOARD_KPI_VALUE,
} from "@/components/ui/cards/kpiCardPresentation";

/** Fila 3: descripción y tendencia en la misma línea, seguidas (tendencia a la derecha del texto). */
export const TRAINER_DASHBOARD_KPI_FOOTER_ROW = "flex w-full min-h-5 min-w-0 justify-start";

export const TRAINER_DASHBOARD_KPI_FOOTER_INNER =
    "inline-flex max-w-full min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0";

export const TRAINER_DASHBOARD_KPI_DESCRIPTION = cn(NEXIA_PORTAL_CARD_DESCRIPTION, "min-w-0 shrink");

/** Solo descripción (sin tendencia): anclada abajo a la izquierda. */
export const TRAINER_DASHBOARD_KPI_DESCRIPTION_SOLO = cn(NEXIA_PORTAL_CARD_DESCRIPTION, "min-w-0");

export const TRAINER_DASHBOARD_KPI_TREND = "inline-flex shrink-0 items-center gap-1 text-xs font-semibold tabular-nums";

export const TRAINER_DASHBOARD_KPI_TREND_UP = "text-success";

export const TRAINER_DASHBOARD_KPI_TREND_DOWN = "text-destructive";

export const TRAINER_DASHBOARD_KPI_TREND_NEUTRAL = "text-muted-foreground";

/** Same token as period_comparison.NO_PREVIOUS_PERIOD. Not copy. */
const NO_PREVIOUS_PERIOD_TOKEN = "no_previous_period";

function spanishDecimal(value: number): string {
    return Math.abs(value).toFixed(1).replace(".", ",");
}

export function trainerDashboardTrendNumber(trend: string): number | null {
    if (!trainerDashboardTrendIsNumeric(trend)) {
        return null;
    }
    const value = Number(trend.trim().replace("%", "").replace(",", "."));
    return Number.isFinite(value) ? value : null;
}

export function trainerDashboardTrendLabel(trend: string): string {
    if (trend === NO_PREVIOUS_PERIOD_TOKEN) {
        return TRAINER_DASHBOARD_COPY.noPreviousPeriod;
    }
    const value = trainerDashboardTrendNumber(trend);
    if (value == null) {
        return trend;
    }
    const body = spanishDecimal(value);
    if (value > 0) {
        return `+${body}`;
    }
    if (value < 0) {
        return `-${body}`;
    }
    return body;
}

export function trainerDashboardTrendIsNumeric(trend: string): boolean {
    return /^[+-]?\d+(?:[.,]\d+)?%?$/.test(trend.trim());
}

export function trainerDashboardAdherenceValue(
    percentage: number,
    status: "value" | "insufficient",
): string {
    if (status === "insufficient") {
        return TRAINER_DASHBOARD_COPY.noPeriodData;
    }
    return `${spanishDecimal(percentage)}\u00A0%`;
}

export function trainerDashboardSatisfactionValue(rating: number, periodReady: boolean): string {
    if (!periodReady) {
        return TRAINER_DASHBOARD_COPY.noPeriodData;
    }
    return `${spanishDecimal(rating)}/5`;
}

export const TRAINER_DASHBOARD_LIST = "space-y-2 sm:space-y-3";

export const TRAINER_DASHBOARD_LIST_ITEM = cn(
    "flex w-full min-h-touch items-center gap-3 rounded-xl border border-border/70 bg-background/30 p-3 text-left",
    "backdrop-blur-sm transition-colors",
    "hover:border-primary/25 hover:bg-primary/5",
    "motion-safe:active:scale-[0.995] motion-reduce:active:scale-100",
    "sm:min-h-0 sm:p-4",
);

export const TRAINER_DASHBOARD_LIST_ITEM_ALERT = cn(
    TRAINER_DASHBOARD_LIST_ITEM,
    "border-l-[3px] border-l-destructive pl-3 sm:pl-4",
);

export const TRAINER_DASHBOARD_LIST_ITEM_TIME = "w-12 shrink-0 font-mono text-sm tabular-nums text-muted-foreground";

export const TRAINER_DASHBOARD_LIST_ITEM_NAME =
    "break-words text-sm font-medium text-foreground";

export const TRAINER_DASHBOARD_LIST_ITEM_META = "truncate text-xs text-muted-foreground";

/** Pie de card del Inicio: filas de salida a ancho completo. Toque 44 px. */
export const TRAINER_DASHBOARD_WIDGET_FOOTER = "mt-2 border-t border-border/70";

export const TRAINER_DASHBOARD_WIDGET_FOOTER_ROW = cn(
    "flex w-full min-h-touch items-center justify-between gap-3 text-left",
    "text-sm font-medium text-foreground",
    "transition-colors hover:bg-primary/5 hover:text-primary",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "motion-safe:active:scale-[0.995] motion-reduce:active:scale-100",
);

export const TRAINER_DASHBOARD_WIDGET_FOOTER_ROW_SPLIT = "border-b border-border/50";

export const TRAINER_DASHBOARD_WIDGET_FOOTER_ICON = "size-4 shrink-0 text-muted-foreground";

export const TRAINER_DASHBOARD_EMPTY = cn(
    TRAINER_DASHBOARD_WIDGET,
    "py-8 text-center sm:py-10",
);

export const TRAINER_DASHBOARD_LOADING_BLOCK = "h-32 animate-pulse rounded-xl bg-muted/30";

export const TRAINER_DASHBOARD_ERROR = cn(
    TRAINER_DASHBOARD_WIDGET,
    "border-destructive/30 bg-destructive/5 text-center",
);

export const TRAINER_DASHBOARD_ERROR_TEXT = "text-sm text-destructive";

export const TRAINER_DASHBOARD_BANNER = cn(
    NEXIA_GLASS_CARD,
    WARNING_NOTICE_SURFACE_CLASS,
    "relative flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between",
);

export const TRAINER_DASHBOARD_BANNER_TEXT = "text-sm text-foreground";

export const TRAINER_DASHBOARD_BANNER_SUCCESS = cn(
    NEXIA_GLASS_CARD,
    "relative flex flex-col gap-3 border-success/25 bg-success/8 p-4 sm:flex-row sm:items-center sm:justify-between",
);

export const TRAINER_DASHBOARD_BANNER_SUCCESS_TEXT = "text-sm text-success";

export const TRAINER_DASHBOARD_BANNER_ACTIONS = "flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end";

export const TRAINER_DASHBOARD_ACTIVITY_ICON = cn(
    "flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-background/40 text-muted-foreground",
);

export const TRAINER_DASHBOARD_SEVERITY_BADGE: Record<string, string> = {
    critical: "rounded-full bg-destructive/10 px-2.5 py-0.5 text-[11px] font-semibold text-destructive",
    high: "rounded-full bg-warning/10 px-2.5 py-0.5 text-[11px] font-semibold text-warning",
    medium: "rounded-full bg-warning/10 px-2.5 py-0.5 text-[11px] font-semibold text-warning",
    low: "rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary",
    default: "rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground",
};

export const TRAINER_DASHBOARD_SESSION_STATUS_BADGE: Record<string, string> = {
    planned: "rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary",
    scheduled: "rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary",
    confirmed: "rounded-full bg-success/10 px-2.5 py-0.5 text-[11px] font-semibold text-success",
    completed: "rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground",
    cancelled: "rounded-full bg-destructive/10 px-2.5 py-0.5 text-[11px] font-semibold text-destructive",
};

export const TRAINER_DASHBOARD_TYPE_CHIP =
    "inline-flex rounded-full bg-muted/60 px-2.5 py-0.5 text-[11px] text-muted-foreground";

export {
    NEXIA_PORTAL_GREETING_H1,
    NEXIA_PORTAL_GREETING_NAME,
    NEXIA_PORTAL_GREETING_SUBTITLE,
};

export const TRAINER_DASHBOARD_KPI_COLOR: Record<string, string> = {
    primary: "text-primary",
    success: "text-success",
    warning: "text-warning",
    destructive: "text-destructive",
    info: "text-primary",
};
