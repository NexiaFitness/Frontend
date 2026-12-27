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

const NEXIA_PENDING_SURFACE = "border-border/70 bg-background/40";

export function nexiaGoalTileClass(isDone: boolean): string {
    return cn(
        "relative flex min-h-9 min-w-0 cursor-default items-stretch overflow-hidden rounded-lg border",
        "transition-colors duration-200 motion-reduce:transition-none",
        isDone ? NEXIA_DONE_SURFACE : NEXIA_PENDING_SURFACE,
    );
}

export function nexiaGoalTileToneClass(isDone: boolean): string {
    return isDone ? "text-success" : "text-muted-foreground";
}

export const NEXIA_GOAL_TILE_FILL = cn(
    "absolute inset-y-0 left-0 bg-success/10",
    "transition-[width] duration-300 motion-reduce:transition-none",
);

export const NEXIA_GOAL_TILE_CHECK = cn(
    "relative flex w-9 shrink-0 items-center justify-center border-r border-inherit",
);

export const NEXIA_GOAL_TILE_BODY = "relative flex min-w-0 flex-1 flex-col justify-center px-3 py-1.5";

export const NEXIA_GOAL_TILE_ROW = "flex min-w-0 items-center justify-between gap-2";

export const NEXIA_GOAL_TILE_LABEL =
    "min-w-0 break-words text-[13px] font-medium leading-tight text-foreground first-letter:uppercase";

export const NEXIA_GOAL_TILE_VALUE = "shrink-0 text-[13px] font-semibold tabular-nums";

export const NEXIA_GOAL_TILE_NOTE = "mt-0.5 block text-[11px] font-normal leading-tight text-warning";
