/**
 * nexiaGoalTilePresentation.ts — Receta de «hecho» y clases de NexiaGoalTile.
 *
 * Notas de mantenimiento: `NEXIA_DONE_SURFACE` es la receta única de «hecho». Muchas pantallas
 * llevan todavía `border-success/30 bg-success/10` a mano; al tocarlas, usar este token.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import { cn } from "@/lib/utils";

/** Fondo semitransparente y borde vivo, sin brillo. */
export const NEXIA_DONE_SURFACE = "border-success/60 bg-success/10";

/** Pasado del objetivo: ámbar suave. Es una métrica, no un aviso. */
export const NEXIA_OVER_SURFACE = "border-warning/50 bg-warning/10";

const NEXIA_PENDING_SURFACE = "border-border/70 bg-background/40";

export type NexiaGoalTileState = "pending" | "done" | "over";

const SURFACE: Record<NexiaGoalTileState, string> = {
    pending: NEXIA_PENDING_SURFACE,
    done: NEXIA_DONE_SURFACE,
    over: NEXIA_OVER_SURFACE,
};

const TONE: Record<NexiaGoalTileState, string> = {
    pending: "text-muted-foreground",
    done: "text-success",
    over: "text-warning",
};

export function nexiaGoalTileClass(state: NexiaGoalTileState): string {
    return cn(
        "relative flex min-h-9 min-w-0 cursor-default items-stretch overflow-hidden rounded-lg border",
        "transition-colors duration-200 motion-reduce:transition-none",
        SURFACE[state],
    );
}

export function nexiaGoalTileToneClass(state: NexiaGoalTileState): string {
    return TONE[state];
}

/** La nota no contradice a la celda: en una verde se lee neutra. */
export function nexiaGoalTileNoteClass(state: NexiaGoalTileState): string {
    return cn(
        "mt-0.5 block text-[11px] font-normal leading-tight",
        state === "done" ? "text-muted-foreground" : "text-warning",
    );
}

export const NEXIA_GOAL_TILE_FILL = cn(
    "absolute inset-y-0 left-0 bg-success/10",
    "transition-[width] duration-300 motion-reduce:transition-none",
);

export const NEXIA_GOAL_TILE_CHECK = cn(
    "relative flex w-9 shrink-0 items-center justify-center border-r border-inherit",
);

export const NEXIA_GOAL_TILE_BODY = "relative flex min-w-0 flex-1 flex-col justify-center px-2 py-1.5 sm:px-3";

export const NEXIA_GOAL_TILE_ROW = "flex min-w-0 items-center justify-between gap-1.5 sm:gap-2";

/** `min-w-min`: el nombre salta de línea entre palabras, nunca dentro de una. */
export const NEXIA_GOAL_TILE_LABEL =
    "min-w-min text-xs font-medium leading-tight text-foreground first-letter:uppercase sm:text-[13px]";

export const NEXIA_GOAL_TILE_VALUE = "shrink-0 text-xs font-semibold tabular-nums sm:text-[13px]";
