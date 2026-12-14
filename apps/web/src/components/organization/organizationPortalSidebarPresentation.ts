/**
 * organizationPortalSidebarPresentation.ts — Copy y clases del árbol lateral portal empresa.
 *
 * Contexto: N2B modos empresa | centro (sidebar + drawer).
 * Notas de mantenimiento: badge de atención por centro reservado (bloque 4).
 *
 * @author Frontend Team
 * @since 2026-12-10
 */

import { Z_DASHBOARD_SIDEBAR_FLYOUT } from "@/lib/stackingPresentation";
import { cn } from "@/lib/utils";

export const ORG_SIDEBAR_SECTION_EMPRESA = "Empresa";

export const ORG_SIDEBAR_SECTION_CENTRO = "Centro";

export const ORG_SIDEBAR_CENTERS_GROUP = "Centros";

export const ORG_SIDEBAR_OWN_WORK = "Mi trabajo";

export const ORG_SIDEBAR_BACK_LABEL = "Volver";

/** Altura fija de fila en rail 4rem y panel expandido (B1). */
export const ORG_SIDEBAR_ROW_HEIGHT = "min-h-touch";

/** Hueco fijo para etiqueta Empresa | Centro (vacío en rail plegado). */
export const ORG_SIDEBAR_SECTION_SLOT = cn(
    "flex h-7 shrink-0 items-end px-3 pb-0.5",
);

export const ORG_SIDEBAR_SECTION_SLOT_LABEL = "text-xs font-medium text-muted-foreground";

/** Orden de secciones primarias (tests + nav). */
export const ORG_SIDEBAR_PRIMARY_NAV_ORDER = ["home", "clients", "team"] as const;

export function orgPortalNavLinkClass(active: boolean, collapsed: boolean, surface: "sidebar" | "drawer"): string {
    if (surface === "drawer") {
        return cn(
            "flex min-h-touch items-center gap-3 rounded-xl px-4 py-3 text-base transition-colors",
            active
                ? "border border-primary/30 bg-primary/10 font-semibold text-primary"
                : "border border-transparent text-foreground/85 hover:border-primary/20 hover:bg-primary/5",
        );
    }
    return cn(
        ORG_SIDEBAR_ROW_HEIGHT,
        "flex w-full items-center gap-3 rounded-md border-l-[3px] text-sm transition-colors duration-150",
        collapsed ? "pl-[14px] pr-[14px]" : "pl-[14px] pr-3",
        active
            ? "border-l-primary bg-primary/10 text-primary"
            : "border-l-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
    );
}

export const ORG_SIDEBAR_DISCLOSURE_BUTTON = cn(
    ORG_SIDEBAR_ROW_HEIGHT,
    "flex w-full items-center gap-2 rounded-md text-sm text-muted-foreground",
    "hover:bg-accent hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
    "pl-[14px] pr-3",
);

export const ORG_SIDEBAR_DISCLOSURE_CHEVRON = cn(
    "h-4 w-4 shrink-0 origin-center text-muted-foreground transition-transform duration-200",
    "motion-reduce:transition-none",
);

export const ORG_SIDEBAR_DISCLOSURE_CHEVRON_OPEN = "rotate-90 motion-reduce:rotate-0";

export const ORG_SIDEBAR_DISCLOSURE_COUNT = "ml-auto text-xs tabular-nums text-muted-foreground";

export const ORG_SIDEBAR_CENTER_ROW = cn(
    "flex min-h-touch w-full items-start gap-2 rounded-md py-2 pl-8 pr-3 text-sm text-muted-foreground text-left",
    "hover:bg-accent hover:text-foreground",
);

export const ORG_SIDEBAR_CENTER_ROW_NAME = "min-w-0 flex-1 line-clamp-2";

/** Mismo aire que el pie del rail (la inicial de la persona): py-4 y 14 px a los lados. */
export const ORG_SIDEBAR_IDENTITY = cn(
    "flex shrink-0 items-center gap-3 border-b border-sidebar-border py-4 pl-[14px] pr-[14px]",
);

export const ORG_SIDEBAR_BACK_SLOT = cn(
    ORG_SIDEBAR_ROW_HEIGHT,
    "flex shrink-0 items-stretch border-b border-sidebar-border",
);

export const ORG_SIDEBAR_IDENTITY_INITIALS = cn(
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/15 text-sm font-semibold text-primary",
);

export const ORG_SIDEBAR_CENTER_IDENTITY_INITIALS = ORG_SIDEBAR_IDENTITY_INITIALS;

export const ORG_SIDEBAR_CENTER_IDENTITY_LABEL = "text-xs font-medium text-muted-foreground";

export const ORG_SIDEBAR_CENTER_IDENTITY_NAME = cn(
    "text-sm font-medium text-foreground line-clamp-1",
);

/** Listas de nav: sin gap vertical entre filas (cada fila = min-h-touch). */
export const ORG_SIDEBAR_NAV_LIST = "flex flex-col gap-0";

export const ORG_SIDEBAR_SECTION_LABEL = cn(ORG_SIDEBAR_SECTION_SLOT_LABEL, "px-3 pb-1 pt-4");

export const ORG_SIDEBAR_FLYOUT_PANEL = cn(
    "fixed flex max-h-[min(70vh,24rem)] w-[13.75rem] flex-col overflow-y-auto",
    Z_DASHBOARD_SIDEBAR_FLYOUT,
    "rounded-r-md border border-sidebar-border border-l-0 bg-sidebar py-2 shadow-lg",
);

export const ORG_SIDEBAR_ATTENTION_SLOT = "ml-auto h-5 min-w-[1.25rem] shrink-0";

export const ORG_SIDEBAR_BACK_BUTTON = cn(
    ORG_SIDEBAR_ROW_HEIGHT,
    "flex h-full w-full items-center gap-2 rounded-none px-3 text-sm font-medium text-primary",
    "hover:bg-primary/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
);

export const ORG_SIDEBAR_BACK_ORG_NAME = "line-clamp-1 text-xs font-normal text-muted-foreground";