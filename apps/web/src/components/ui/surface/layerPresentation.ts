/**
 * layerPresentation.ts — Superficie única de lo que se abre encima: ventana, panel y hoja móvil.
 * Contexto: NexiaPremiumModal, SidePanel y BottomSheet se ven como la misma familia. Cambia la
 * forma (centro, lado, abajo), no el material.
 * Notas de mantenimiento: un color nuevo aquí llega a las tres. Doc: DESIGN_PREMIUM §5.1.
 * @author Frontend Team
 * @since 9.2.0
 */

import { cn } from "@/lib/utils";

export const NEXIA_LAYER_SURFACE =
    "border-border/70 bg-gradient-to-b from-card/98 via-card/94 to-background/95 backdrop-blur-xl";

export const NEXIA_LAYER_BACKDROP = "bg-black/65 backdrop-blur-[3px]";

/** Radio de la hoja que sube desde abajo. */
export const NEXIA_LAYER_SHEET_RADIUS = "rounded-t-[1.35rem]";

export const NEXIA_LAYER_SHEET_SHADOW = "shadow-[0_-20px_60px_-16px] shadow-black/55";

export const NEXIA_LAYER_HANDLE = "mx-auto h-1 w-10 shrink-0 rounded-full bg-muted-foreground/35";

/** Pie fijo: separa la acción de lo que se desplaza. */
export const NEXIA_LAYER_FOOTER = cn(
    "shrink-0 border-t border-border/50",
    "bg-background/75 backdrop-blur-md supports-[backdrop-filter]:bg-background/55",
    "shadow-[0_-12px_32px_-12px] shadow-black/35",
);

/** Cerrar: 44 px, siempre a la vista. */
export const NEXIA_LAYER_CLOSE = cn(
    "inline-flex size-11 shrink-0 items-center justify-center rounded-lg border transition-colors",
    "border-border/70 bg-surface/60 text-foreground hover:border-primary/40 hover:text-primary",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
    "disabled:pointer-events-none disabled:opacity-50",
);

/** Título que recibe el foco cuando desaparece el botón que lo tenía (useFocusHome). */
export const NEXIA_FOCUS_HOME =
    "scroll-mt-32 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60";
