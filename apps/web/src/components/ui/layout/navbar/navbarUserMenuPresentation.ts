/**
 * navbarUserMenuPresentation.ts — Tokens del menú de usuario en navbar (contexto org).
 *
 * Contexto: popover de cambio de contexto y «Crear empresa» (N1). Sin lógica de dominio.
 * Notas de mantenimiento: alinear con DESIGN_PREMIUM; objetivos táctiles mínimos.
 *
 * @author Frontend Team
 * @since 2026-12-10
 */

import { cn } from "@/lib/utils";

export const NAVBAR_USER_MENU_PANEL = cn(
    "fixed z-[250] min-w-[min(100vw-2rem,18rem)] rounded-lg border border-border bg-popover p-1 shadow-lg",
);

export const NAVBAR_USER_MENU_ITEM = cn(
    "flex min-h-touch w-full items-center rounded-md px-3 py-2.5 text-left text-sm transition-colors",
    "text-foreground hover:bg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
);

export const NAVBAR_USER_MENU_ITEM_CURRENT = cn(NAVBAR_USER_MENU_ITEM, "bg-primary/10 text-primary");

export const NAVBAR_USER_MENU_SEPARATOR = "my-1 border-t border-border";

export const NAVBAR_USER_MENU_TRIGGER = cn(
    "flex items-center gap-3 rounded-lg px-1 py-1 transition-colors",
    "hover:bg-accent/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
);

export const NAVBAR_USER_MENU_CHEVRON = "size-4 shrink-0 text-muted-foreground";