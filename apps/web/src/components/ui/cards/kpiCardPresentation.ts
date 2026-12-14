/**
 * kpiCardPresentation.ts — Tokens compartidos KPI (entrenador, portal empresa, etc.).
 * Una sola receta visual: etiqueta atleta, valor foreground, icono 20px arriba-dcha, línea 3 descripción.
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

/** Contenido centrado en vertical; icono sigue arriba en la fila body (`items-start`). */
export const KPI_CARD_SHELL = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative flex h-full min-h-0 flex-col justify-center px-4 py-6",
);

export const KPI_CARD_SHELL_HOVER = cn(
    KPI_CARD_SHELL,
    "transition-all duration-150",
    "hover:bg-surface-2/30 motion-safe:hover:-translate-y-0.5 motion-reduce:hover:translate-y-0",
);

export const KPI_CARD_BODY = "flex items-start justify-between gap-3";

export const KPI_CARD_TEXT_STACK = "flex min-w-0 flex-1 flex-col gap-2";

/**
 * Por debajo de `xl` no todas las etiquetas caben en una línea.
 * Reservar dos alinea las cifras. En `xl` la fila de cuatro ya es ancha.
 */
export const KPI_CARD_LABEL = cn(ATHLETE_SECTION_LABEL, "min-h-[2.125rem] xl:min-h-0");

export const KPI_CARD_VALUE = "text-2xl font-bold tabular-nums text-foreground sm:text-3xl";

/** Tinte opcional en mini-métricas (filas centro, tablas); la cifra del KPI usa siempre `KPI_CARD_VALUE`. */
export const KPI_VALUE_TONE: Record<NexiaTone, string> = {
    neutral: "text-foreground",
    primary: "text-primary",
    success: "text-success",
    warning: "text-warning",
    destructive: "text-destructive",
};

export const KPI_CARD_DESCRIPTION = cn(NEXIA_PORTAL_CARD_DESCRIPTION, "min-w-0");

export const KPI_CARD_ICON_WRAP =
    "shrink-0 rounded-lg border border-border/60 bg-background/40 p-2.5 backdrop-blur-sm";

export const KPI_CARD_ICON = "h-5 w-5";

/** Tinte del glifo del icono (borde del wrap neutro; paridad dashboard entrenador). */
export const KPI_CARD_ICON_TONE: Record<NexiaTone, string> = {
    neutral: "text-muted-foreground",
    primary: "text-primary",
    success: "text-success",
    warning: "text-warning",
    destructive: "text-destructive",
};