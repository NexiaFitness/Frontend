/**
 * appMobileShellPresentation.ts — Tokens del shell móvil común (atleta, entrenador, empresa).
 * Contexto: reutiliza el cromado premium del portal atleta; la barra inferior es la nav principal bajo lg.
 * Notas de mantenimiento: no inventar glass ni alturas. El atleta sigue en 48 px; plataforma en 44 px.
 * @author Frontend Team
 * @since 2026-12-25
 */

import { cn } from "@/lib/utils";
import { NEXIA_SCROLLBAR } from "@/components/ui/layout/scrollPresentation";
import {
    ATHLETE_CHROME_BAR,
    ATHLETE_CHROME_BAR_TOP_DIVIDER,
} from "@/components/athlete/layout/athleteLayoutClasses";

export const APP_MOBILE_SHELL =
    "flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden bg-background pt-[env(safe-area-inset-top)]";

const APP_MOBILE_SHELL_MAIN_BASE = cn(
    "min-h-0 flex-1 overflow-x-hidden overflow-y-auto overflow-anchor-none",
    NEXIA_SCROLLBAR,
);

/** Reserva la barra inferior medida y el aviso de versión nueva. */
const APP_MOBILE_SHELL_MAIN_NAV_CLEARANCE =
    "pb-[calc(var(--app-bottom-nav-height,4rem)+var(--pwa-update-banner-height,0px))]";

export const APP_MOBILE_SHELL_MAIN_PLATFORM = cn(
    APP_MOBILE_SHELL_MAIN_BASE,
    APP_MOBILE_SHELL_MAIN_NAV_CLEARANCE,
    "px-6 pt-7",
);

export function athleteMobileMainClass(hasBottomNav: boolean): string {
    return cn(APP_MOBILE_SHELL_MAIN_BASE, hasBottomNav && APP_MOBILE_SHELL_MAIN_NAV_CLEARANCE);
}

export const APP_MOBILE_SHELL_HEADER = cn(
    ATHLETE_CHROME_BAR,
    "relative z-30 flex h-14 shrink-0 items-center justify-between gap-3 px-4",
);

export const APP_MOBILE_SHELL_HEADER_DIVIDER = ATHLETE_CHROME_BAR_TOP_DIVIDER;

export const APP_BOTTOM_NAV = cn(
    ATHLETE_CHROME_BAR,
    "fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] lg:hidden",
);

export const APP_BOTTOM_NAV_DIVIDER = ATHLETE_CHROME_BAR_TOP_DIVIDER;

export const APP_BOTTOM_NAV_LIST = "mx-auto flex h-16 max-w-lg items-stretch justify-around";

export const APP_BOTTOM_NAV_LINK_ATHLETE =
    "flex min-h-touch-athlete flex-1 flex-col items-center justify-center gap-0.5 px-0.5 text-[9px] font-medium leading-tight transition-colors xs:text-[10px] sm:text-caption";

export const APP_BOTTOM_NAV_LINK_PLATFORM =
    "flex min-h-touch flex-1 flex-col items-center justify-center gap-0.5 px-0.5 text-[10px] font-medium leading-tight transition-colors sm:text-caption";

export const APP_BOTTOM_NAV_LINK_ACTIVE = "text-primary";

export const APP_BOTTOM_NAV_LINK_IDLE = "text-muted-foreground hover:text-foreground";

export const APP_MORE_SHEET_LIST = "flex flex-col";

export const APP_MORE_SHEET_LINK = cn(
    "flex min-h-touch w-full items-center gap-3 rounded-lg px-1 py-2 text-left text-sm text-foreground",
    "hover:bg-primary/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
);

export const APP_MORE_SHEET_LINK_ACTIVE = "bg-primary/10 text-primary";

export const APP_MORE_SHEET_SECTION = "mb-2 mt-4 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground";

export const APP_BOTTOM_NAV_HEIGHT_VAR = "--app-bottom-nav-height";

export const ATHLETE_BOTTOM_NAV_HEIGHT_VAR = "--athlete-bottom-nav-height";
