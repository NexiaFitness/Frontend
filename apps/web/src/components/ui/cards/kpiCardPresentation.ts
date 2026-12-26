/**
 * kpiCardPresentation.ts — Tokens compartidos KPI (entrenador, portal empresa, etc.).
 * Una sola receta visual: etiqueta atleta, valor foreground, icono 20px fijo
 * arriba a la derecha desde `sm` (en el móvil no cabe), línea 3 descripción.
 */

import { cn } from "@/lib/utils";
import {
    ATHLETE_SECTION_LABEL,
    NEXIA_PORTAL_CARD_DESCRIPTION,
} from "@/components/athlete/account/athleteSettingsPresentation";
import { NEXIA_GLASS_CARD, NEXIA_GLASS_CARD_DESKTOP } from "@/components/ui/surface/glassSurfacePresentation";
import type { NexiaTone } from "@/components/ui/tone";

export const KPI_CARD_GRID = cn(
    "grid grid-cols-2 items-stretch gap-3",
    "sm:gap-4",
    "lg:grid-cols-4 lg:gap-5",
);

export const KPI_CARD_GRID_CELL = "h-full min-h-0";

/** El texto arranca arriba. El icono no viaja con la cifra: va fijo en la esquina. */
export const KPI_CARD_SHELL = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative flex h-full min-h-0 flex-col justify-start px-4 py-6",
);

export const KPI_CARD_SHELL_HOVER = cn(
    KPI_CARD_SHELL,
    "transition-all duration-150",
    "hover:bg-surface-2/30 motion-safe:hover:-translate-y-0.5 motion-reduce:hover:translate-y-0",
);

export const KPI_CARD_BODY = "flex items-start justify-between gap-3";

/** `sm:pr-14` deja libre la esquina del icono. Sin eso la etiqueta se mete debajo. */
export const KPI_CARD_TEXT_STACK = "flex min-w-0 flex-1 flex-col gap-2 sm:pr-14";

/**
 * Por debajo de `xl` no todas las etiquetas caben en una línea.
 * Reservar dos alinea las cifras. En `xl` la fila de cuatro ya es ancha.
 */
export const KPI_CARD_LABEL = cn(ATHLETE_SECTION_LABEL, "min-h-[2.125rem] xl:min-h-0");

/** `text-3xl` parte «Sin datos» cuando hay cuatro tarjetas en una fila mediana. */
export const KPI_CARD_VALUE =
    "break-words text-2xl font-bold tabular-nums text-foreground xl:text-3xl";

/** Tinte opcional en mini-métricas (filas centro, tablas); la cifra del KPI usa siempre `KPI_CARD_VALUE`. */
export const KPI_VALUE_TONE: Record<NexiaTone, string> = {
    neutral: "text-foreground",
    primary: "text-primary",
    success: "text-success",
    warning: "text-warning",
    destructive: "text-destructive",
};

export const KPI_CARD_DESCRIPTION = cn(NEXIA_PORTAL_CARD_DESCRIPTION, "min-w-0");

/**
 * Misma esquina en las cuatro tarjetas. En flujo, una cifra a dos líneas
 * centraba el bloque y el icono bajaba. En el móvil no cabe.
 */
export const KPI_CARD_ICON_WRAP =
    "max-sm:hidden sm:absolute sm:right-4 sm:top-6 shrink-0 rounded-lg border border-border/60 bg-background/40 p-2.5 backdrop-blur-sm";

export const KPI_CARD_ICON = "h-5 w-5";

/** Tinte del glifo del icono (borde del wrap neutro; paridad dashboard entrenador). */
export const KPI_CARD_ICON_TONE: Record<NexiaTone, string> = {
    neutral: "text-muted-foreground",
    primary: "text-primary",
    success: "text-success",
    warning: "text-warning",
    destructive: "text-destructive",
};
