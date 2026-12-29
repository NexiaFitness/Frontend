/**
 * templateLibraryPresentation.ts — Planificación y plantillas (premium compartido).
 *
 * Tabs Planificación | Plantillas en TrainingPlansPage comparten shell, toolbar, filtros,
 * grid, empty y loading. Create/detalle plantilla reutilizan la misma capa.
 *
 * Doc: DESIGN_PREMIUM.md (raíz)
 * Patrón: exercisesLibraryPresentation.ts · templateEditorPresentation.ts
 */

import { TEMPLATE_LEVEL } from "@nexia/shared/types/training";
import { cn } from "@/lib/utils";
import {
    ATHLETE_PRIMARY_CTA,
    ATHLETE_SECTION_LABEL,
    NEXIA_PORTAL_CARD_DESCRIPTION,
    NEXIA_PORTAL_CARD_TITLE,
    NEXIA_PORTAL_PAGE_EYEBROW,
} from "@/components/athlete/account/athleteSettingsPresentation";
import {
    ATHLETE_EMPTY_STATE_CARD,
    ATHLETE_EMPTY_STATE_DESCRIPTION,
    ATHLETE_EMPTY_STATE_GLOW,
    ATHLETE_EMPTY_STATE_TITLE,
} from "@/components/athlete/empty/athleteEmptyStatePresentation";
import { NEXIA_GLASS_CARD, NEXIA_GLASS_CARD_DESKTOP } from "@/components/ui/surface/glassSurfacePresentation";
import {
    PLATFORM_BADGE_ROW,
    PLATFORM_BODY_MUTED,
    PLATFORM_FIELD_VALUE,
    PLATFORM_PAGE_SHELL,
    PLATFORM_PAGE_WITH_FIXED_FOOTER,
    PLATFORM_SECTION_LABEL,
} from "@/components/ui/surface/platformPremiumPresentation";
import { PLATFORM_DASHBOARD_FOOTER_BTN } from "@/components/ui/forms/platformFormPresentation";

export {
    PLATFORM_BACK_BUTTON as TEMPLATE_LIBRARY_BACK_BUTTON,
    PLATFORM_PAGE_HEADER as TEMPLATE_LIBRARY_HEADER,
    PLATFORM_PAGE_TITLE_WRAP as TEMPLATE_LIBRARY_TITLE_WRAP,
    PLATFORM_LOADING_ROW as TEMPLATE_LIBRARY_LOADING_ROW,
} from "@/components/ui/surface/platformPremiumPresentation";

/** Shell compartido — ambos tabs de /dashboard/training-plans (ancho completo del main). */
export const TRAINING_PLANS_TABS_PAGE = cn(
    PLATFORM_PAGE_SHELL,
    "relative pb-10 lg:pb-12",
);

export const TRAINING_PLANS_TABS_GLOW =
    "pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.12),transparent_72%)]";

export const TRAINING_PLANS_TABS_STACK = "relative space-y-5 sm:space-y-6";

export const TRAINING_PLANS_TABS_PRIMARY_CTA = cn(
    ATHLETE_PRIMARY_CTA,
    "w-full min-h-touch sm:w-auto sm:min-h-0 sm:px-5",
);

/** Barra filtros premium (paridad ExercisesLibraryToolbar · glass + rim). */
export const TRAINING_PLANS_TABS_TOOLBAR = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative flex flex-wrap items-center gap-3 p-4 sm:p-5",
);

export function trainingPlansTabsFilterChipClass(active: boolean): string {
    return cn(
        "inline-flex h-9 min-h-touch shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors sm:min-h-0",
        active
            ? "border-primary bg-primary/10 text-primary"
            : "border-border/80 text-muted-foreground hover:border-input hover:text-foreground",
    );
}

export function trainingPlansTabsFilterCountClass(active: boolean): string {
    return cn("tabular-nums font-normal", active ? "text-primary/60" : "text-muted-foreground/50");
}

export const TRAINING_PLANS_TABS_SEARCH_WRAP = "relative ml-auto h-9 w-full min-w-0 sm:w-56";

export const TRAINING_PLANS_TABS_SEARCH_ICON =
    "pointer-events-none absolute left-2.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-primary";

export const TRAINING_PLANS_TABS_SEARCH_INPUT = "h-9 w-full bg-surface/80 pl-8";

export const TRAINING_PLANS_TABS_CARD_GRID = cn(
    "grid grid-cols-1 gap-4",
    "sm:grid-cols-2 sm:gap-5",
    "lg:grid-cols-3 lg:gap-6",
);

export const TRAINING_PLANS_TABS_LOADING_SHELL = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative flex min-h-[200px] items-center justify-center p-12",
);

export const TRAINING_PLANS_TABS_EMPTY_SHELL = cn(ATHLETE_EMPTY_STATE_CARD, "relative border-dashed");

export const TRAINING_PLANS_TABS_EMPTY_GLOW = ATHLETE_EMPTY_STATE_GLOW;

export const TRAINING_PLANS_TABS_EMPTY_TITLE = ATHLETE_EMPTY_STATE_TITLE;

export const TRAINING_PLANS_TABS_EMPTY_BODY = ATHLETE_EMPTY_STATE_DESCRIPTION;

export const TRAINING_PLANS_TABS_SECTION_DESC = cn(NEXIA_PORTAL_PAGE_EYEBROW, "mb-4 block");

export const PLANNING_LIBRARY_COPY = {
    pageSubtitle: "Programas de entrenamiento asignados a clientes",
    sectionDescription: "Programas de entrenamiento asignados a clientes actualmente",
    createFirst: "Crear primera planificación",
    searchPlaceholder: "Buscar plan o cliente...",
} as const;

export const TEMPLATE_LIBRARY_COPY = {
    pageSubtitle: "Programas reutilizables que puedes asignar a varios clientes",
    createSubtitle: "Nombre y objetivo; después armarás el programa por semanas",
    createBack: "Biblioteca",
    detailBack: "Biblioteca",
    sectionBasic: "Información básica",
    sectionLibrary: "Biblioteca",
    sectionVisibility: "Visibilidad",
    libraryHint:
        "Las plantillas usan semanas 1, 2, 3… Al asignar, eliges la fecha de inicio y NEXIA arma el calendario.",
} as const;

export const TEMPLATE_LIBRARY_PAGE = TRAINING_PLANS_TABS_PAGE;

export const TEMPLATE_LIBRARY_GLOW = TRAINING_PLANS_TABS_GLOW;

export const TEMPLATE_LIBRARY_STACK = TRAINING_PLANS_TABS_STACK;

export const TEMPLATE_LIBRARY_PRIMARY_CTA = TRAINING_PLANS_TABS_PRIMARY_CTA;

export const TEMPLATE_LIBRARY_TOOLBAR = TRAINING_PLANS_TABS_TOOLBAR;

export const templateLibraryFilterChipClass = trainingPlansTabsFilterChipClass;

export const templateLibraryFilterCountClass = trainingPlansTabsFilterCountClass;

export const TEMPLATE_LIBRARY_SEARCH_WRAP = TRAINING_PLANS_TABS_SEARCH_WRAP;

export const TEMPLATE_LIBRARY_SEARCH_ICON = TRAINING_PLANS_TABS_SEARCH_ICON;

export const TEMPLATE_LIBRARY_SEARCH_INPUT = TRAINING_PLANS_TABS_SEARCH_INPUT;

export const TEMPLATE_LIBRARY_CARD_GRID = TRAINING_PLANS_TABS_CARD_GRID;

export const TEMPLATE_LIBRARY_CARD = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative flex h-full flex-col gap-4 p-4 pt-5 sm:p-5",
    "transition-all duration-150",
    "hover:border-primary/30 hover:bg-surface-2/25",
    "motion-safe:active:scale-[0.995] motion-reduce:active:scale-100",
);

/** Card de biblioteca clicable (plan asignado o plantilla). */
export const TEMPLATE_LIBRARY_CARD_INTERACTIVE = cn(
    TEMPLATE_LIBRARY_CARD,
    "cursor-pointer text-left",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
);

/** Chip objetivo / categoría (tinte glass — DESIGN_PREMIUM §3). */
export const PLANNING_LIBRARY_GOAL_CHIP = cn(
    "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium backdrop-blur-sm",
);

export const TEMPLATE_LIBRARY_CARD_TITLE = cn(NEXIA_PORTAL_CARD_TITLE, "line-clamp-2 text-left");

export const TEMPLATE_LIBRARY_CARD_TITLE_BTN = cn(
    TEMPLATE_LIBRARY_CARD_TITLE,
    "min-w-0 flex-1 rounded-sm hover:text-primary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
);

export const TEMPLATE_LIBRARY_CARD_BADGE_ROW = cn(PLATFORM_BADGE_ROW, "mt-2");

export const TEMPLATE_LIBRARY_CARD_META = NEXIA_PORTAL_CARD_DESCRIPTION;

export const TEMPLATE_LIBRARY_CARD_STATS = "space-y-2 text-sm";

export const TEMPLATE_LIBRARY_CARD_STAT_ROW = "flex justify-between text-muted-foreground";

export const TEMPLATE_LIBRARY_CARD_STAT_VALUE = "tabular-nums text-foreground";

export const TEMPLATE_LIBRARY_CARD_ACTIONS = "mt-auto shrink-0 space-y-2 pt-1";

export const TEMPLATE_LIBRARY_CARD_HINT = cn(NEXIA_PORTAL_CARD_DESCRIPTION, "text-xs");

export const TEMPLATE_LIBRARY_CARD_SECONDARY_BTN =
    "w-full border-primary/30 text-primary hover:bg-primary/10";

/** Duplicar plantilla / sesión — ghost-primary de footer (05_ACTION_HIERARCHY). */
export const TEMPLATE_LIBRARY_DUPLICATE_BTN = cn(
    PLATFORM_DASHBOARD_FOOTER_BTN,
    "justify-center",
);

export const TEMPLATE_LIBRARY_CARD_DUPLICATE_BTN = TEMPLATE_LIBRARY_DUPLICATE_BTN;

export const PLANNING_LIBRARY_CARD_AUX_BTN = cn(
    PLATFORM_DASHBOARD_FOOTER_BTN,
    "justify-center",
);

export const TEMPLATE_LIBRARY_LOADING_SHELL = TRAINING_PLANS_TABS_LOADING_SHELL;

export const TEMPLATE_LIBRARY_EMPTY_SHELL = TRAINING_PLANS_TABS_EMPTY_SHELL;

export const TEMPLATE_LIBRARY_EMPTY_GLOW = TRAINING_PLANS_TABS_EMPTY_GLOW;

export const TEMPLATE_LIBRARY_EMPTY_TITLE = TRAINING_PLANS_TABS_EMPTY_TITLE;

export const TEMPLATE_LIBRARY_EMPTY_BODY = TRAINING_PLANS_TABS_EMPTY_BODY;

export const TEMPLATE_LIBRARY_FORM_PAGE = cn(TEMPLATE_LIBRARY_PAGE, PLATFORM_PAGE_WITH_FIXED_FOOTER);

export const TEMPLATE_LIBRARY_FORM_STACK = "relative space-y-5 pb-28 sm:space-y-6 sm:pb-8";

export const TEMPLATE_LIBRARY_FORM_SECTION = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative space-y-5 p-4 pt-5 sm:p-6",
);

export const TEMPLATE_LIBRARY_FORM_SECTION_TITLE = ATHLETE_SECTION_LABEL;

export const TEMPLATE_LIBRARY_FORM_FIELD_LABEL = PLATFORM_SECTION_LABEL;

export const TEMPLATE_LIBRARY_FORM_FIELD_ERROR = "mt-1 text-sm text-destructive";

export const TEMPLATE_LIBRARY_FORM_TAG = cn(
    "inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm text-primary",
);

export const TEMPLATE_LIBRARY_FORM_FOOTER = cn(
    "fixed inset-x-0 bottom-0 z-20 border-t border-border/80 bg-background/90 p-4 backdrop-blur-md",
    "sm:static sm:z-auto sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none",
);

export const TEMPLATE_LIBRARY_FORM_ACTIONS = "flex w-full flex-col gap-3 sm:flex-row sm:justify-end";

export const TEMPLATE_LIBRARY_DETAIL_PAGE = TEMPLATE_LIBRARY_PAGE;

export const TEMPLATE_LIBRARY_DETAIL_SHELL = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative space-y-4 p-4 pt-5 sm:p-6",
);

export const TEMPLATE_LIBRARY_DETAIL_TITLE = NEXIA_PORTAL_CARD_TITLE;

export const TEMPLATE_LIBRARY_DETAIL_DESCRIPTION = PLATFORM_BODY_MUTED;

export const TEMPLATE_LIBRARY_DETAIL_HINT = cn(
    "border-l-2 border-primary/30 pl-3",
    NEXIA_PORTAL_CARD_DESCRIPTION,
);

export const TEMPLATE_LIBRARY_DETAIL_META_GRID = cn(
    "grid grid-cols-1 gap-4 text-sm sm:grid-cols-2",
);

export const TEMPLATE_LIBRARY_DETAIL_META_LABEL = PLATFORM_SECTION_LABEL;

export const TEMPLATE_LIBRARY_DETAIL_META_VALUE = PLATFORM_FIELD_VALUE;

export const TEMPLATE_LIBRARY_DETAIL_ACTIONS = "flex flex-wrap gap-2 sm:justify-end";

export const TEMPLATE_LIBRARY_LEVEL_BADGE: Record<string, string> = {
    beginner: "text-success",
    intermediate: "text-warning",
    advanced: "text-primary",
};

export const TEMPLATE_LIBRARY_SECTION_DESC = TRAINING_PLANS_TABS_SECTION_DESC;

/** Card plan asignado (tab Planificación) — misma receta glass que plantilla. */
export const PLANNING_LIBRARY_CARD = TEMPLATE_LIBRARY_CARD_INTERACTIVE;

export const PLANNING_LIBRARY_CARD_PLAN_NAME = cn(
    NEXIA_PORTAL_CARD_TITLE,
    "line-clamp-2 text-left text-sm font-semibold sm:text-base",
);

export const PLANNING_LIBRARY_CARD_CLIENT_NAME = cn(
    NEXIA_PORTAL_CARD_DESCRIPTION,
    "truncate text-left text-xs sm:text-sm",
);

export const PLANNING_LIBRARY_CARD_DATE_RANGE = cn(
    NEXIA_PORTAL_CARD_DESCRIPTION,
    "text-xs tabular-nums text-muted-foreground",
);

export const PLANNING_LIBRARY_CARD_BADGE_ROW = TEMPLATE_LIBRARY_CARD_BADGE_ROW;

export const PLANNING_LIBRARY_CARD_STATS = TEMPLATE_LIBRARY_CARD_STATS;

export const PLANNING_LIBRARY_CARD_STAT_ROW = TEMPLATE_LIBRARY_CARD_STAT_ROW;

export const PLANNING_LIBRARY_CARD_STAT_VALUE = TEMPLATE_LIBRARY_CARD_STAT_VALUE;

export const PLANNING_LIBRARY_CARD_ACTIONS = cn(
    TEMPLATE_LIBRARY_CARD_ACTIONS,
    "border-t border-border/60 pt-3",
);

export const PLAN_STATUS_FILTER_OPTIONS = [
    { value: "all", label: "Todas" },
    { value: "active", label: "Activos" },
    { value: "completed", label: "Completados" },
    { value: "paused", label: "Pausados" },
    { value: "cancelled", label: "Cancelados" },
] as const;

export const TEMPLATE_LEVEL_FILTER_OPTIONS = [
    { value: "all", label: "Todas" },
    { value: TEMPLATE_LEVEL.BEGINNER, label: "Principiante" },
    { value: TEMPLATE_LEVEL.INTERMEDIATE, label: "Intermedio" },
    { value: TEMPLATE_LEVEL.ADVANCED, label: "Avanzado" },
] as const;

export const PLANNING_LIBRARY_STATUS_BADGE: Record<string, string> = {
    active: "text-success",
    operational: "text-success",
    future: "text-primary",
    completed: "text-primary",
    paused: "text-warning",
    cancelled: "text-destructive",
    expired: "text-destructive",
    complete: "text-success",
    no_sessions: "text-muted-foreground",
};

/** Color del estado de un plan según la clave de `resolveTrainingPlanDisplayBadge`. */
export function planningLibraryStatusClass(statusKey: string): string {
    return PLANNING_LIBRARY_STATUS_BADGE[statusKey] ?? PLANNING_LIBRARY_STATUS_BADGE.no_sessions;
}
