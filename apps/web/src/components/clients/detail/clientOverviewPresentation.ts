/**
 * clientOverviewPresentation.ts — Tokens copy y clases UI tab Resumen.
 *
 * Orden scroll canónico (main/producción): KPIs → Acción → Comunicación → …
 * Doc: design/entrenador/UX-OVERVIEW-COCKPIT.md §0.4 · design/platform/04_REGISTRY_CODIGO_FUENTE.md §11
 */

import type { OverviewStatChipTone } from "@/hooks/clients/clientOverviewPulse.types";
import { PLATFORM_SECTION_LABEL } from "@/components/ui/surface/platformPremiumPresentation";

/** Orden de zonas en ClientOverviewTab — no cambiar sin petición explícita del usuario. */
export const OVERVIEW_ZONE_SCROLL_ORDER = [
    "kpi",
    "action",
    "comms",
    "recommendations",
    "activity",
    "relation",
] as const;

export const OVERVIEW_ZONE_TITLES = {
    pageTitle: "Resumen",
    action: "Acción inmediata",
    comms: "Comunicación con el atleta",
    kpiSection: "Indicadores clave",
    activity: "Actividad reciente",
    relation: "Relación y seguimiento",
    planActive: "Plan activo",
    planEmpty: "Sin plan activo",
    planEmptyDetail: "Pulsa Planificar para elegir plantilla o crear un plan personalizado.",
    planAlignedBadge: "Alineado con objetivo",
    trainingProfile: "Perfil de entrenamiento",
    trainingProfileHint:
        "Referencia general según experiencia, frecuencia y duración de sesión del cliente.",
} as const;

export const OVERVIEW_COMMS_COPY = {
    empty:
        "Cuando el atleta complete una sesión, lo verás aquí.",
    pendingBadge: "Pendiente de respuesta",
    respondedBadge: "Respondido",
    historyToggle: (n: number) => `Ver ${n} anteriores`,
    hideHistory: "Ocultar historial",
} as const;

export const OVERVIEW_ACTIVITY_LABELS = {
    lastSession: "Última sesión",
    loadBridge: "Últimas cargas",
    signal: "Señal de carga",
    completedBadge: "Completada",
    viewExecution: "Ver ejecución",
    gymHistoryLink: "Historial gym",
    emptyTitle: "Sin sesiones completadas",
    emptyDetail: "Programa la primera sesión para empezar a registrar actividad.",
    emptyLeft: "No completó ninguna sesión.",
    emptyCta: "Ir a Sesiones",
    loadEmpty: "Aún no hay cargas registradas por el atleta en sesiones completadas.",
    loadRecent: "Últimas cargas registradas",
} as const;

export function formatOverviewRecentLoad(load: {
    exercise_name: string;
    weight_kg: number | null;
    reps: number | null;
}): string {
    const parts = [load.exercise_name];
    if (load.weight_kg != null) parts.push(`${load.weight_kg} kg`);
    if (load.reps != null) parts.push(`${load.reps} reps`);
    return parts.join(" · ");
}

export const OVERVIEW_QUERY_ERROR = {
    retry: "Reintentar",
    kpi: "No se pudo cargar este indicador.",
    weeklyLoad: "No se pudo cargar la carga semanal.",
    lastSession: "No se pudo cargar la última sesión.",
    loadBridge: "No se pudieron cargar las últimas cargas.",
    plan: "No se pudo cargar el plan activo.",
    relation: "No se pudo cargar la relación y el seguimiento.",
    comms: "No se pudo cargar la comunicación con el atleta.",
    alerts: "No se pudieron cargar las alertas.",
    recommendations: "No se pudieron cargar las recomendaciones.",
} as const;

export const OVERVIEW_STAT_CHIP_LABELS = {
    adherence: "Adherencia",
    monotony: "Monotonía",
    weight: "Peso",
    fatigue: "Fatiga media",
    risk: "Riesgo",
    nextSession: "Próxima sesión",
} as const;

export const ORG_SUPERVISION_METRIC_NOTE =
    "En Clientes (empresa) el listado usa cumplimiento de 28 días cerrados. Aquí la adherencia mide el plan activo en los últimos 14 días.";

export const OVERVIEW_KPI_DESCRIPTIONS: Record<string, string> = {
    adherence: "Plan activo · últimos 14 días",
    monotony: "Variación del estímulo",
    weight: "Último registro corporal",
    fatigue: "Pre / post sesión (media)",
    risk: "Nivel de riesgo de fatiga",
    next_session: "Siguiente sesión programada",
};

/** Card KPI compacto — grid tab Resumen (ClientOverviewKpiGrid). */
export const OVERVIEW_KPI_TILE_CLASS =
    "flex min-h-[112px] flex-col gap-2 rounded-lg border bg-surface p-4 transition-all duration-150 ease-out hover:-translate-y-0.5";

export const OVERVIEW_CHIP_TONE_TO_KPI: Record<
    OverviewStatChipTone,
    "primary" | "success" | "warning" | "destructive" | "info"
> = {
    neutral: "primary",
    success: "success",
    warning: "warning",
    destructive: "destructive",
};

/** Shell sección premium (trainer — sin glass). */
export const OVERVIEW_SECTION_SHELL =
    "rounded-lg border border-border bg-surface p-5";

/** Card shell compartido alertas + plan. El mínimo de 280 px solo aplica cuando van en pareja. */
export const OVERVIEW_ACTION_CARD =
    "flex flex-col rounded-lg border border-border bg-surface p-5";

export const OVERVIEW_COMMS_PENDING =
    "border-l-[3px] border-l-warning";

export const OVERVIEW_COMMS_OK =
    "border-l-[3px] border-l-success bg-success/10";

export const OVERVIEW_HOVER_CARD =
    "transition-all duration-150 ease-out hover:-translate-y-0.5";

/** Card-7 — fila interactiva actividad */
export const OVERVIEW_ACTIVITY_CARD_CLASS =
    "group rounded-lg border border-border bg-card px-4 py-4 transition-all duration-150 ease-out hover:border-primary/30 hover:bg-surface-2/50 cursor-pointer text-left w-full";

/** Card-5 — empty con accent (trainer, no glass atleta) */
export const OVERVIEW_EMPTY_CARD_CLASS =
    "rounded-lg border border-border border-l-2 border-l-primary bg-card p-5 shadow-sm";

export const OVERVIEW_SECTION_LABEL = PLATFORM_SECTION_LABEL;

export function clientTabPath(
    clientId: number,
    tab: string,
    extra?: Record<string, string>,
): string {
    const params = new URLSearchParams({ tab, ...extra });
    return `/dashboard/clients/${clientId}?${params.toString()}`;
}
