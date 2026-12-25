/**
 * clientHeaderPresentation.ts — Tokens premium header ficha cliente (trainer).
 *
 * Tipografía NEXIA_PORTAL_*; glass en Observaciones (paridad dashboard widgets).
 * Acciones header: inbox + Editar perfil (ghost-primary); sin CTA Planificar — ver 05_ACTION_HIERARCHY §2.2.
 * Doc: design/entrenador/UX-OVERVIEW-COCKPIT.md · design/platform/04_REGISTRY_CODIGO_FUENTE.md §11
 */

import { cn } from "@/lib/utils";
import {
    ATHLETE_SECTION_LABEL,
    NEXIA_PORTAL_CARD_TITLE,
    NEXIA_PORTAL_GREETING_NAME,
    NEXIA_PORTAL_GREETING_SUBTITLE,
    NEXIA_PORTAL_PAGE_EYEBROW,
} from "@/components/athlete/account/athleteSettingsPresentation";
import { NEXIA_GLASS_CARD, NEXIA_GLASS_CARD_DESKTOP } from "@/components/ui/surface/glassSurfacePresentation";
import { PLATFORM_PAGE_TITLE_H1 } from "@/components/ui/surface/platformPremiumPresentation";
import type { ServiceStatus } from "@nexia/shared/types/clientRelationship";
import { LEFT_SECTION_TITLE, SERVICE_PAUSED_LABEL } from "@/components/clients/clientLeavePresentation";

/** Ocultar CTA hasta que el flujo de reportes esté listo en producto. */
export const CLIENT_HEADER_SHOW_GENERATE_REPORT = false;

export {
    PLATFORM_PAGE_TITLE_H1,
    NEXIA_PORTAL_GREETING_NAME,
    NEXIA_PORTAL_GREETING_SUBTITLE,
    NEXIA_PORTAL_PAGE_EYEBROW,
};

/**
 * Shell cabecera — mobile-first: aire superior + stack vertical.
 * Bloques mayores (heading / prefs / obs) con gap-4.
 */
export const CLIENT_HEADER_SHELL = "flex flex-col gap-3 pt-1 sm:gap-5 sm:pt-0";

/** Bajo lg: Volver a la izquierda; bandeja y editar a la derecha, misma fila. */
export const CLIENT_HEADER_MOBILE_TOOLBAR =
    "flex items-center justify-between gap-2 lg:hidden";

export const CLIENT_HEADER_MOBILE_TOOLBAR_ACTIONS = "flex items-center gap-1";

/** Lápiz de editar perfil bajo lg: zona táctil 44 px, sin texto. */
export const CLIENT_HEADER_EDIT_ICON_BUTTON =
    "min-h-touch min-w-touch px-0 lg:hidden";

export const CLIENT_HEADER_EDIT_LABELED_BUTTON = "min-h-9";

/**
 * Página de ficha / edición. Bajo lg el shell solo reserva la barra inferior;
 * pb-24 deja aire para que el último bloque no se pegue al menú (DESIGN_PREMIUM §2).
 */
export const CLIENT_FILE_PAGE = "space-y-8 pb-24 lg:pb-10";

export const CLIENT_FILE_PAGE_FOCUS = "space-y-0 pb-24 lg:pb-10";

export const CLIENT_FILE_TAB_PANEL = "pt-2";

export const CLIENT_EDIT_PAGE = "space-y-8 pb-24 pt-1 lg:pb-10";

/**
 * Bloque breadcrumbs + hero — gap ≥16px (breadcrumb → título).
 */
export const CLIENT_HEADER_HEADING_BLOCK = "flex min-w-0 flex-col gap-4";

/** Mobile: columna (identidad → meta → acciones). Título→meta 4–8px (gap-1.5). */
export const CLIENT_HEADER_HERO_OUTER = "flex flex-col gap-1.5 sm:gap-3";

/** Fila avatar + nombre — centrados en el eje vertical. */
export const CLIENT_HEADER_NAME_ROW = "flex items-center gap-3 sm:gap-5";

/** Título + acciones desktop en la misma línea. */
export const CLIENT_HEADER_TITLE_ROW =
    "flex items-center justify-between gap-2 sm:gap-3";

/** Nombre + avatar en la misma fila (mobile y desktop). */
export const CLIENT_HEADER_IDENTITY_BLOCK = "min-w-0 flex-1";

/**
 * Título página (h1) — techo PLATFORM_PAGE_TITLE_H1 en 375px; sm/lg solo escalan.
 * No reducir bajo el techo tipográfico en mobile.
 */
export const CLIENT_HEADER_NAME = cn(
    PLATFORM_PAGE_TITLE_H1,
    "min-w-0 whitespace-normal break-words",
);

/** Meta bajo el nombre, a la derecha del avatar. Título→meta 4–8px. */
export const CLIENT_HEADER_META = cn(
    NEXIA_PORTAL_GREETING_SUBTITLE,
    "mt-1 text-xs leading-relaxed sm:text-sm",
);

/** Barra de acciones — alinear items; flex solo con breakpoint (evitar anular hidden). */
export const CLIENT_HEADER_ACTIONS_ALIGN = "items-center gap-2";

export const CLIENT_HEADER_DESKTOP_ACTIONS_WRAP = cn(
    "hidden lg:flex lg:shrink-0",
    CLIENT_HEADER_ACTIONS_ALIGN,
);

/** Campana inbox — h-9, icono visible; badge en esquina exterior. */
export const CLIENT_HEADER_INBOX_BELL = cn(
    "relative mr-3 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
    "border border-primary/30 bg-surface-2 text-primary",
    "transition-colors hover:border-primary/45 hover:bg-primary/10 active:bg-primary/15",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
);

export const CLIENT_HEADER_INBOX_BELL_ICON = "size-[18px] shrink-0 text-primary";

export const CLIENT_HEADER_AVATAR_RING = cn(
    "shrink-0 rounded-full ring-2 ring-primary/25 transition-all duration-200",
    "group-hover:ring-primary/50 group-hover:shadow-[0_0_24px_-8px] group-hover:shadow-primary/35",
    "group-focus-visible:ring-primary",
);

/** Avatar + nombre → resumen del cliente (misma fila, un solo control). */
export function clientHeaderIdentityHomeClass(isHome: boolean): string {
    return cn(
        "group flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left sm:gap-5",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        isHome ? "cursor-default" : "cursor-pointer hover:bg-surface/35 active:bg-surface/50",
    );
}

export const CLIENT_HEADER_PREF_GRID = cn(
    "grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4 lg:gap-5",
);

export const CLIENT_HEADER_PREF_TOGGLE = cn(
    "flex min-h-touch w-full items-center justify-between gap-2 text-left",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
);

export const CLIENT_HEADER_PREF_SUMMARY =
    "min-w-0 truncate text-xs text-muted-foreground";

/** Preferencias y observaciones viven en Resumen bajo lg; en cabecera solo desde lg. */
export const CLIENT_HEADER_DESKTOP_PROFILE = "hidden lg:flex lg:flex-col lg:gap-5";

export const CLIENT_OVERVIEW_PROFILE = "flex flex-col gap-4 lg:hidden";

export const CLIENT_HEADER_TABS_STICKY = cn(
    "sticky top-0 z-20 -mx-1 bg-background/95 py-2 backdrop-blur",
    "lg:static lg:z-auto lg:mx-0 lg:bg-transparent lg:py-0 lg:backdrop-blur-none",
);

/** Tile preferencia — provisional; estilo definitivo pendiente de producto. */
export const CLIENT_HEADER_PREF_CELL = cn(
    "min-w-0 rounded-xl border border-border/55 px-3 py-2.5 text-center sm:px-4 sm:py-3.5",
    "transition-colors hover:border-border/80",
);

export const CLIENT_HEADER_PREF_LABEL = cn(
    ATHLETE_SECTION_LABEL,
    "block text-[10px] leading-tight sm:text-[11px]",
);

export const CLIENT_HEADER_PREF_VALUE = cn(
    "mt-1.5 text-sm font-semibold leading-snug text-foreground sm:text-base",
    "break-words text-center",
);

/** Bloque observaciones — glass dashboard + rim cyan. */
export const CLIENT_HEADER_OBS_SHELL = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative overflow-hidden p-4 pt-5 sm:p-5 sm:pt-6",
);

export const CLIENT_HEADER_OBS_HEADER =
    "mb-4 flex flex-wrap items-center justify-between gap-2";

export const CLIENT_OVERVIEW_OBS_SHELL = "flex flex-col gap-3";

export const CLIENT_HEADER_OBS_DESKTOP_HEADER = "hidden lg:flex";

export const CLIENT_HEADER_OBS_TITLE = NEXIA_PORTAL_CARD_TITLE;

export const CLIENT_HEADER_OBS_QUICK_NOTE = cn(
    "mb-4 space-y-3 rounded-lg border border-primary/20 bg-primary/[0.04] p-3 sm:p-4",
);

export const CLIENT_HEADER_OBS_NOTE_LIST = "space-y-3";

export const CLIENT_HEADER_OBS_NOTE_ITEM = cn(
    "rounded-lg border border-border/45 bg-background/25 px-3 py-2.5 sm:px-4 sm:py-3",
);

export const CLIENT_HEADER_OBS_NOTE_LABEL = cn(ATHLETE_SECTION_LABEL, "mb-1 block");

export const CLIENT_HEADER_OBS_EMPTY =
    "text-sm leading-relaxed text-muted-foreground/85";

export const CLIENT_HEADER_NOTE_BODY =
    "whitespace-pre-wrap text-sm font-medium leading-relaxed text-foreground";

export const CLIENT_HEADER_QUICK_NOTE_TRIGGER = cn(
    "text-xs font-semibold text-primary transition-colors",
    "hover:text-primary/80 hover:underline",
);

/** Bajo lg, «+ Añadir nota» conserva zona táctil de 44 px. */
export const CLIENT_OVERVIEW_QUICK_NOTE_TRIGGER = cn(
    CLIENT_HEADER_QUICK_NOTE_TRIGGER,
    "inline-flex min-h-touch items-center",
);

/** Meta «Alta {fecha}» cuando el cliente está activo; «Fecha de alta» si está de baja o en pausa (evita confundir con estado de servicio). */
export const CLIENT_HEADER_ENROLLMENT_ACTIVE_PREFIX = "Alta";
export const CLIENT_HEADER_ENROLLMENT_DATE_PREFIX = "Fecha de alta";

const CLIENT_HEADER_SERVICE_BADGE_BASE = cn(
    "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
);

export function clientHeaderServiceBadgeLabel(
    serviceStatus: ServiceStatus | undefined,
): string | null {
    if (serviceStatus === "left") return LEFT_SECTION_TITLE;
    if (serviceStatus === "paused") return SERVICE_PAUSED_LABEL;
    return null;
}

export function clientHeaderServiceBadgeClass(serviceStatus: ServiceStatus): string {
    if (serviceStatus === "left") {
        return cn(
            CLIENT_HEADER_SERVICE_BADGE_BASE,
            "border-border/60 bg-muted/50 text-muted-foreground",
        );
    }
    return cn(
        CLIENT_HEADER_SERVICE_BADGE_BASE,
        "border-primary/25 bg-primary/10 text-primary",
    );
}
