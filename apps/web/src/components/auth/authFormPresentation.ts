/**
 * authFormPresentation.ts — Tokens visuales auth móvil (< lg).
 * Alineado con DESIGN_MOBILE §6.7 glass + portal atleta premium.
 */

import { cn } from "@/lib/utils";
import { NEXIA_FORM_CONTROL_HELPER } from "@/components/ui/forms/formControlPresentation";
import {
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
} from "@/components/ui/surface/glassSurfacePresentation";
import {
    NEXIA_SEGMENTED_SHELL,
    NEXIA_SEGMENTED_TRACK_EQUAL,
    nexiaSegmentedItemClass,
} from "@/components/ui/surface/platformPremiumPresentation";

/** Inputs táctiles en móvil (44px). Desktop mantiene h-9. */
export const AUTH_INPUT_MOBILE = cn(
    "max-lg:min-h-touch max-lg:rounded-lg max-lg:px-4 max-lg:text-base",
    "max-lg:border-border/70 max-lg:bg-background/80 max-lg:backdrop-blur-sm"
);

/** Select táctil en móvil. */
export const AUTH_SELECT_MOBILE = cn(
    "max-lg:min-h-touch max-lg:rounded-lg max-lg:px-4 max-lg:text-base",
    "max-lg:border-border/70 max-lg:bg-background/80 max-lg:backdrop-blur-sm"
);

/** CTA principal auth en móvil. */
export const AUTH_SUBMIT_MOBILE = cn(
    "max-lg:min-h-touch-athlete max-lg:text-base max-lg:font-semibold",
    "max-lg:shadow-[0_8px_28px_-10px] max-lg:shadow-primary/35",
    "motion-safe:max-lg:active:scale-[0.98] motion-reduce:max-lg:active:scale-100"
);

/** Enlace secundario — sin subrayado pesado en móvil. */
export const AUTH_LINK =
    "text-sm font-medium text-primary transition-colors hover:text-primary/80 max-lg:no-underline lg:underline lg:underline-offset-4";

export const AUTH_LINK_MUTED = "text-sm text-muted-foreground";

/** Columna del formulario: centrada en login, arriba en el alta (el botón no se va). */
export const AUTH_LAYOUT_FORM_CENTER =
    "items-center justify-center px-4 py-8 sm:px-8 lg:px-10 lg:py-12";

export const AUTH_LAYOUT_FORM_START =
    "items-start justify-center px-4 py-4 sm:px-8 lg:px-10 lg:py-5";

export const AUTH_FORM_STACK = "space-y-3";

export const AUTH_TITLE = "text-xl font-bold text-foreground";

export const AUTH_SUBTITLE = "mt-1 text-sm leading-snug text-muted-foreground";

/** Selector de alta: una fila, mismos tokens que la barra segmentada. */
export const AUTH_WORK_MODE_SHELL = NEXIA_SEGMENTED_SHELL;

export const AUTH_WORK_MODE_TRACK = NEXIA_SEGMENTED_TRACK_EQUAL;

export const AUTH_WORK_MODE_INPUT = "sr-only";

export function authWorkModeItemClass(selected: boolean): string {
    return cn(
        nexiaSegmentedItemClass(selected, "equal"),
        "cursor-pointer has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/40"
    );
}

/** La empresa se abre en corto. reduced motion deja el cambio instantáneo. */
export const AUTH_COMPANY_REVEAL = cn(
    "grid grid-rows-[0fr] transition-[grid-template-rows] duration-200 ease-out",
    "motion-reduce:transition-none"
);

export const AUTH_COMPANY_REVEAL_OPEN = "grid-rows-[1fr]";

export const AUTH_COMPANY_REVEAL_INNER = "min-h-0 overflow-hidden";

export const AUTH_COMPANY_FIELDS = "space-y-3 pt-3";

export const AUTH_FIELD_HINT = NEXIA_FORM_CONTROL_HELPER;

export const AUTH_REGISTER_COPY = {
    title: "Únete a NEXIA",
    subtitle: "Entra como entrenador o abre tu centro.",
    workMode: "Cómo trabajas",
    trainer: "Soy entrenador",
    company: "Tengo una empresa",
    companyName: "Empresa",
    companyPlaceholder: "Nombre del centro",
    alsoTrains: "También entreno clientes",
    alsoTrainsHint: "Actívalo si vas a entrenar clientes en esta empresa.",
    passwordPlaceholder: "Tu contraseña",
    athlete: "¿Eres atleta? Entra con la invitación que te envíen.",
    hasAccount: "¿Ya tienes cuenta?",
    login: "Inicia sesión",
    submit: "Crear cuenta",
    submitting: "Creando cuenta...",
} as const;

/** Card contenedor auth (mobile). */
export const AUTH_CARD_MOBILE = NEXIA_GLASS_CARD;

/** Card desktop — mantiene look plataforma previo. */
export const AUTH_CARD_DESKTOP = NEXIA_GLASS_CARD_DESKTOP;
