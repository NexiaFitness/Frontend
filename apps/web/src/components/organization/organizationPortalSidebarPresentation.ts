/**
 * organizationPortalSidebarPresentation.ts — Copy y clases del árbol lateral portal empresa.
 *
 * Contexto: N2B modos empresa | centro (sidebar + drawer).
 * Notas de mantenimiento: badge de atención por centro reservado (bloque 4).
 *
 * @author Frontend Team
 * @since 2026-12-10
 */

import { cn } from "@/lib/utils";

export const ORG_SIDEBAR_SECTION_EMPRESA = "Empresa";

export const ORG_SIDEBAR_SECTION_CENTRO = "Centro";

export const ORG_SIDEBAR_CENTERS_GROUP = "Centros";

export const ORG_SIDEBAR_OWN_WORK = "Mi trabajo";

export const ORG_SIDEBAR_BACK_LABEL = "Volver";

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
        "flex items-center gap-3 rounded-md border-l-[3px] py-2.5 text-sm transition-colors duration-150",
        collapsed ? "pl-[14px] pr-[14px]" : "pl-[14px] pr-3",
        active
            ? "border-l-primary bg-primary/10 text-primary"
            : "border-l-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
    );
}

export const ORG_SIDEBAR_DISCLOSURE_BUTTON = cn(
    "flex min-h-touch w-full items-center gap-2 rounded-md py-2.5 text-sm text-muted-foreground",
    "hover:bg-accent hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
    "pl-[14px] pr-3",
);

export const ORG_SIDEBAR_DISCLOSURE_CHEVRON = cn(
    "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
);

export const ORG_SIDEBAR_DISCLOSURE_COUNT = "ml-auto text-xs tabular-nums text-muted-foreground";

export const ORG_SIDEBAR_CENTER_ROW = cn(
    "flex min-h-touch w-full items-start gap-2 rounded-md py-2 pl-8 pr-3 text-sm text-muted-foreground text-left",
    "hover:bg-accent hover:text-foreground",
);

export const ORG_SIDEBAR_CENTER_ROW_NAME = "min-w-0 flex-1 line-clamp-2";

export const ORG_SIDEBAR_IDENTITY = cn(
    "flex items-center gap-3 px-3 py-3 min-h-touch border-b border-sidebar-border",
);

export const ORG_SIDEBAR_IDENTITY_INITIALS = cn(
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/15 text-sm font-semibold text-primary",
);

export const ORG_SIDEBAR_CENTER_IDENTITY_INITIALS = ORG_SIDEBAR_IDENTITY_INITIALS;

export const ORG_SIDEBAR_CENTER_IDENTITY_LABEL = "text-xs font-medium text-muted-foreground";

export const ORG_SIDEBAR_CENTER_IDENTITY_NAME = cn(
    "text-sm font-medium text-foreground line-clamp-2",
);

export const ORG_SIDEBAR_SECTION_LABEL = "px-3 pb-1 pt-4 text-xs font-medium text-muted-foreground";

export const ORG_SIDEBAR_FLYOUT_PANEL = cn(
    "fixed z-[60] flex max-h-[min(70vh,24rem)] w-[13.75rem] flex-col overflow-y-auto",
    "rounded-r-md border border-sidebar-border border-l-0 bg-sidebar py-2 shadow-lg",
);

export const ORG_SIDEBAR_ATTENTION_SLOT = "ml-auto h-5 min-w-[1.25rem] shrink-0";

export const ORG_SIDEBAR_BACK_BUTTON = cn(
    "flex min-h-touch w-full items-center gap-2 px-3 py-2 text-sm font-medium text-primary",
    "hover:bg-primary/10 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
);