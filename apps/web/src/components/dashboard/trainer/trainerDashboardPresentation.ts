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
} from "@/components/athlete/empty/athleteEmptyStatePresentation";
import { NEXIA_GLASS_CARD, NEXIA_GLASS_CARD_DESKTOP } from "@/components/ui/surface/glassSurfacePresentation";
import {
    PLATFORM_PAGE_SHELL,
} from "@/components/ui/surface/platformPremiumPresentation";

export const TRAINER_DASHBOARD_COPY = {
    alertsTitle: "Requiere atención",
    todayTitle: "Hoy",
    clientsTitle: "Mis clientes",
    activityTitle: "Actividad reciente",
    billingTitle: "Facturación",
    billingEmpty: "Todavía no hay datos de cobros.",
    noPreviousPeriod: "Sin periodo anterior",
    window28: "28 días",
    noPeriodData: "Sin datos",
    viewAllClients: "Ver todos",
    newAppointment: "Nueva cita",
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

export const TRAINER_DASHBOARD_WIDGET = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative overflow-hidden p-4 pt-5 sm:p-5",
);

export const TRAINER_DASHBOARD_EMPTY_BODY = ATHLETE_EMPTY_STATE_DESCRIPTION;

/** Vacío compacto (1–2 líneas) — sin min-height ni flex-1 que infle la card. */
export const TRAINER_DASHBOARD_WIDGET_EMPTY_INLINE = cn(
    TRAINER_DASHBOARD_EMPTY_BODY,
    "mt-0 py-2 text-center sm:py-3",
);

export const TRAINER_DASHBOARD_WIDGET_HEADER = "mb-3 flex min-h-10 items-center justify-between gap-3";

export const TRAINER_DASHBOARD_WIDGET_TITLE = NEXIA_PORTAL_CARD_TITLE;

export const TRAINER_DASHBOARD_WIDGET_EYEBROW = cn(NEXIA_PORTAL_PAGE_EYEBROW, "mb-3 block");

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

export const TRAINER_DASHBOARD_LIST_ITEM_META = "truncate text-xs text-muted-foreground";

export const TRAINER_DASHBOARD_EMPTY = cn(
    TRAINER_DASHBOARD_WIDGET,
    "py-8 text-center sm:py-10",
);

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
