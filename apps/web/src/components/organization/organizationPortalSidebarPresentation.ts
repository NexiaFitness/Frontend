/**
 * organizationPortalSidebarPresentation.ts — Copy y clases del árbol lateral portal empresa.
 *
 * Contexto: N2 navegación acordeón (sidebar + drawer). Alineado con enlaces actuales
 * del DashboardSidebar (border-l-[3px], bg-primary/10).
 * Notas de mantenimiento: badge de atención por centro reservado (bloque 4).
 *
 * @author Frontend Team
 * @since 2026-12-10
 */

import { cn } from "@/lib/utils";

export const ORG_SIDEBAR_SECTION_EMPRESA = "Empresa";

export const ORG_SIDEBAR_CENTERS_GROUP = "Centros";

export const ORG_SIDEBAR_OWN_WORK = "Mi trabajo";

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
    "flex min-h-touch w-full items-center gap-3 rounded-md py-2.5 text-sm text-muted-foreground",
    "hover:bg-accent hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
    "pl-[14px] pr-3",
);

export const ORG_SIDEBAR_CENTER_ROW = cn(
    "flex min-h-touch w-full items-center gap-2 rounded-md py-2 pl-8 pr-3 text-sm text-muted-foreground",
    "hover:bg-accent hover:text-foreground",
);

export const ORG_SIDEBAR_CENTER_SUB_LINK = (active: boolean) =>
    cn(
        "flex items-center gap-3 rounded-md border-l-[3px] py-2 text-sm transition-colors",
        "pl-10 pr-3",
        active
            ? "border-l-primary bg-primary/10 text-primary"
            : "border-l-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
    );

export const ORG_SIDEBAR_IDENTITY = cn(
    "flex items-center gap-3 px-3 py-3 min-h-touch border-b border-sidebar-border",
);

export const ORG_SIDEBAR_IDENTITY_INITIALS = cn(
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/15 text-sm font-semibold text-primary",
);

export const ORG_SIDEBAR_SECTION_LABEL = "px-3 pb-1 pt-4 text-xs font-medium text-muted-foreground";

export const ORG_SIDEBAR_FLYOUT_PANEL = cn(
    "fixed z-[60] flex max-h-[min(70vh,24rem)] w-[13.75rem] flex-col overflow-y-auto",
    "rounded-r-md border border-sidebar-border border-l-0 bg-sidebar py-2 shadow-lg",
);

export const ORG_SIDEBAR_CENTER_ACTIVE_DOT = cn(
    "absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-primary",
);

export const ORG_SIDEBAR_ATTENTION_SLOT = "ml-auto h-5 min-w-[1.25rem] shrink-0";