/**
 * nexiaPremiumModalPresentation.ts — Marco de la ventana premium (superficie de layerPresentation + rim cyan).
 *
 * Referencia canónica: BlockPatternPickerSheet (wizard D-PAP patrones).
 * Migración prevista: sustituir BaseModal en flujos entrenador/admin premium.
 *
 * Doc: DESIGN_PREMIUM.md §4.1 · §5 · §6
 */

import { cn } from "@/lib/utils";
import {
    NEXIA_PORTAL_CARD_DESCRIPTION,
    NEXIA_PORTAL_CARD_TITLE,
} from "@/components/athlete/account/athleteSettingsPresentation";
import { NEXIA_DIVIDER_GLOW } from "@/components/ui/surface/nexiaDividerPresentation";
import {
    NEXIA_LAYER_BACKDROP,
    NEXIA_LAYER_CLOSE,
    NEXIA_LAYER_FOOTER,
    NEXIA_LAYER_HANDLE,
    NEXIA_LAYER_SHEET_RADIUS,
    NEXIA_LAYER_SURFACE,
} from "@/components/ui/surface/layerPresentation";

export type NexiaPremiumModalMaxWidth =
    | "sm"
    | "md"
    | "lg"
    | "xl"
    | "2xl"
    | "3xl";

const NEXIA_PREMIUM_MODAL_MAX_WIDTH_CLASS: Record<
    NexiaPremiumModalMaxWidth,
    string
> = {
    sm: "sm:max-w-sm",
    md: "sm:max-w-md",
    lg: "sm:max-w-lg",
    xl: "sm:max-w-xl",
    "2xl": "sm:max-w-2xl",
    "3xl": "sm:max-w-3xl",
};

export function nexiaPremiumModalShellClass(
    maxWidth: NexiaPremiumModalMaxWidth = "2xl",
): string {
    return cn(
        "relative flex w-full flex-col overflow-hidden",
        "max-h-[min(92vh,44rem)]",
        NEXIA_PREMIUM_MODAL_MAX_WIDTH_CLASS[maxWidth],
        "border focus:outline-none sm:rounded-xl",
        NEXIA_LAYER_SHEET_RADIUS,
        NEXIA_LAYER_SURFACE,
        "shadow-[0_28px_90px_-18px] shadow-black/90",
        "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:z-[2] before:h-px",
        "before:bg-gradient-to-r before:from-transparent before:via-white/12 before:to-transparent",
        "animate-in slide-in-from-bottom fade-in duration-300 motion-reduce:animate-none sm:zoom-in-95 sm:slide-in-from-bottom-0",
    );
}

export const NEXIA_PREMIUM_MODAL_OVERLAY_CLASS =
    "fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4";

export const NEXIA_PREMIUM_MODAL_BACKDROP_CLASS =
    cn("absolute inset-0 animate-in fade-in duration-200 motion-reduce:animate-none", NEXIA_LAYER_BACKDROP);

/** Asa: solo cuando la ventana sube como hoja. */
export const NEXIA_PREMIUM_MODAL_HANDLE_CLASS = cn(NEXIA_LAYER_HANDLE, "mt-3 sm:hidden");

export const NEXIA_PREMIUM_MODAL_HEADER_CLASS = cn(
    "relative z-[1] shrink-0 px-5 pb-3 pt-4 sm:px-6 sm:pt-5",
);

export const NEXIA_PREMIUM_MODAL_HEADER_ROW_CLASS =
    "flex items-start justify-between gap-3";

export const NEXIA_PREMIUM_MODAL_TITLE_CLASS = cn(
    NEXIA_PORTAL_CARD_TITLE,
    "text-left text-base sm:text-lg",
);

/** Acento inline en título (p. ej. día de la semana). */
export const NEXIA_PREMIUM_MODAL_TITLE_ACCENT_CLASS = "text-primary";

export const NEXIA_PREMIUM_MODAL_DESCRIPTION_CLASS = cn(
    NEXIA_PORTAL_CARD_DESCRIPTION,
    "mt-1.5 max-w-prose text-left leading-relaxed",
);

export const NEXIA_PREMIUM_MODAL_HEADER_DIVIDER_WRAP_CLASS =
    "relative z-[1] shrink-0 px-5 py-0.5 sm:px-6";

export const NEXIA_PREMIUM_MODAL_HEADER_DIVIDER_LINE_CLASS = NEXIA_DIVIDER_GLOW;

/** Cuerpo con scroll único — no anidar overflow en hijos salvo listas largas internas. */
export const NEXIA_PREMIUM_MODAL_BODY_CLASS = cn(
    "relative z-[1] min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 scrollbar-primary sm:px-6",
);

export const NEXIA_PREMIUM_MODAL_FOOTER_CLASS = cn(
    NEXIA_LAYER_FOOTER,
    "relative z-[1] px-5 py-4 sm:px-6",
    "pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4",
);

export const NEXIA_PREMIUM_MODAL_FOOTER_ROW_CLASS =
    "flex items-center justify-between gap-3 [&_button]:min-h-touch lg:[&_button]:min-h-0";

export const NEXIA_PREMIUM_MODAL_CLOSE_BTN_CLASS = NEXIA_LAYER_CLOSE;

/** CTA principal del pie — paridad footer atleta / wizard D-PAP. */
export const NEXIA_PREMIUM_MODAL_PRIMARY_CTA_CLASS = cn(
    "min-w-[7.5rem] shadow-[0_8px_28px_-10px] shadow-primary/35",
);

/** Confirmaciones (eliminar, logout): acciones alineadas a la derecha en el footer fijo. */
export const NEXIA_PREMIUM_MODAL_CONFIRM_ACTIONS_CLASS = cn(
    "ml-auto flex flex-wrap items-center justify-end gap-2 sm:gap-3",
);

/** Nombre de entidad en copy destructivo (sesión, plan, cliente). */
export const NEXIA_PREMIUM_MODAL_ENTITY_EMPHASIS_CLASS =
    "font-medium text-foreground";
