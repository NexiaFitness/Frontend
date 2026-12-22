/**
 * dataTablePresentation.ts — Prioridad de columnas y superficies de la tabla genérica.
 * Contexto: F1-UI0. Por debajo de md la lista sustituye a la tabla. La prioridad 2 entra con la tabla; la 3, desde xl.
 * Notas de mantenimiento: un solo cristal por superficie, no uno por fila. El enlace de la fila se estira sobre el tr; el tr tiene que ser el ancestro posicionado. La cabecera usa text-xs: text-caption, dentro de cn(), se pierde junto a un color de texto. En plain la tabla vive en una tarjeta con p-4: el separador sale hasta el borde y el texto vuelve con px-4. Cabeceras y celdas hacen wrap para que la tarjeta overflow-hidden no recorte columnas a 768. En la lista móvil cada prioridad 1 ocupa su línea; las siguientes llevan el nombre de columna.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { cn } from "@/lib/utils";
import { NEXIA_GLASS_CARD, NEXIA_GLASS_CARD_DESKTOP } from "@/components/ui/surface/glassSurfacePresentation";

export type NexiaColumnPriority = 1 | 2 | 3;

export function nexiaDataTablePriorityClass(priority: NexiaColumnPriority): string {
    if (priority === 2) return "hidden md:table-cell";
    if (priority === 3) return "hidden xl:table-cell";
    return "";
}

export const NEXIA_DATA_TABLE_ROOT = "flex w-full min-w-0 flex-col gap-3";

export type NexiaDataTableSurface = "card" | "plain";

export const NEXIA_DATA_TABLE_LIST = cn(NEXIA_GLASS_CARD, "relative md:hidden");

export const NEXIA_DATA_TABLE_LIST_PLAIN = "relative md:hidden";

export const NEXIA_DATA_TABLE_PANEL = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative hidden w-full min-w-0 md:block",
);

export const NEXIA_DATA_TABLE_PANEL_PLAIN = "relative hidden w-full min-w-0 md:block";

export function nexiaDataTableListClass(surface: NexiaDataTableSurface): string {
    return surface === "plain" ? NEXIA_DATA_TABLE_LIST_PLAIN : NEXIA_DATA_TABLE_LIST;
}

export function nexiaDataTablePanelClass(surface: NexiaDataTableSurface): string {
    return surface === "plain" ? NEXIA_DATA_TABLE_PANEL_PLAIN : NEXIA_DATA_TABLE_PANEL;
}

export const NEXIA_DATA_TABLE = "w-full min-w-0 border-collapse text-left";

export const NEXIA_DATA_TABLE_HEAD_CELL =
    "border-b border-border/70 px-3 py-2 text-left align-middle text-xs font-semibold uppercase tracking-wide whitespace-normal break-words text-muted-foreground";

/** La tarjeta ya tiene p-4. Sin esto el borde de la celda se queda corto y no llega al borde. */
export const NEXIA_DATA_TABLE_PLAIN_BLEED = "-mx-4 w-[calc(100%+2rem)]";

export const NEXIA_DATA_TABLE_HEAD_CELL_PLAIN =
    "border-b border-border/60 px-4 py-2 text-left align-middle text-xs font-semibold uppercase tracking-wide whitespace-normal break-words text-muted-foreground";

export const NEXIA_DATA_TABLE_SORT_BUTTON =
    "min-h-touch w-full justify-start whitespace-normal px-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:bg-primary/10 hover:text-foreground md:min-h-0";

export const NEXIA_DATA_TABLE_CELL =
    "border-b border-border/60 px-3 py-3 align-middle text-sm whitespace-normal break-words text-foreground";

export const NEXIA_DATA_TABLE_CELL_PLAIN =
    "border-b border-border/60 px-4 py-3 align-middle text-sm whitespace-normal break-words text-foreground";

export function nexiaDataTableHeadCellClass(surface: NexiaDataTableSurface): string {
    return surface === "plain" ? NEXIA_DATA_TABLE_HEAD_CELL_PLAIN : NEXIA_DATA_TABLE_HEAD_CELL;
}

export function nexiaDataTableCellClass(surface: NexiaDataTableSurface): string {
    return surface === "plain" ? NEXIA_DATA_TABLE_CELL_PLAIN : NEXIA_DATA_TABLE_CELL;
}

export const NEXIA_DATA_TABLE_ROW =
    "relative focus-within:bg-primary/5 focus-within:ring-2 focus-within:ring-inset focus-within:ring-ring";

export const NEXIA_DATA_TABLE_ROW_LINK =
    "text-left font-medium text-foreground after:absolute after:inset-0 after:content-[''] focus-visible:outline-none";

export const NEXIA_DATA_TABLE_ROW_BUTTON = cn(
    NEXIA_DATA_TABLE_ROW_LINK,
    "h-auto min-h-0 w-auto max-w-full justify-start whitespace-normal px-0 py-0 font-medium normal-case tracking-normal text-foreground hover:bg-transparent",
);

export const NEXIA_DATA_TABLE_LIST_DIVIDER = "border-t border-border/60";

export const NEXIA_DATA_TABLE_LIST_LINK = cn(
    "flex min-h-touch w-full flex-col items-start justify-center gap-0.5 px-3 py-3 text-left",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
    "motion-safe:active:scale-[0.995] motion-reduce:active:scale-100",
);

export const NEXIA_DATA_TABLE_LIST_LINK_PLAIN = cn(NEXIA_DATA_TABLE_LIST_LINK, "px-4");

export const NEXIA_DATA_TABLE_LIST_PRIMARY =
    "block w-full min-w-0 break-words text-sm font-medium text-foreground";

export const NEXIA_DATA_TABLE_LIST_META =
    "block w-full min-w-0 break-words text-sm text-muted-foreground";

/** Etiqueta a la izquierda y cifra a la derecha, con su detalle debajo. */
export const NEXIA_DATA_TABLE_LIST_LABELED =
    "flex w-full min-w-0 items-start justify-between gap-3 py-0.5 text-sm text-muted-foreground";

export const NEXIA_DATA_TABLE_LIST_LABELED_VALUE = "min-w-0 text-right text-foreground";

export const NEXIA_DATA_TABLE_BODY = "[&>tr:last-child>td]:border-b-0";

export const NEXIA_DATA_TABLE_MORE_TOGGLE =
    "relative z-10 min-h-touch min-w-touch shrink-0 justify-center px-2 text-xs font-medium text-muted-foreground hover:bg-primary/10 hover:text-foreground motion-reduce:transition-none motion-safe:transition-colors";

export const NEXIA_DATA_TABLE_MORE_LABEL = "Más datos";

export const NEXIA_DATA_TABLE_DETAIL_ROW = "bg-muted/30 xl:hidden";

export const NEXIA_DATA_TABLE_DETAIL_GRID =
    "grid grid-cols-2 gap-x-4 gap-y-2 px-3 py-3 text-sm md:px-4";

export const NEXIA_DATA_TABLE_DETAIL_LABEL = "text-xs text-muted-foreground";

export const NEXIA_DATA_TABLE_DETAIL_VALUE = "text-right font-medium text-foreground";

export const NEXIA_DATA_TABLE_LIST_ROW = "flex w-full items-stretch";

export const NEXIA_DATA_TABLE_LIST_MAIN = "flex min-w-0 flex-1 flex-col gap-0.5";

export const NEXIA_DATA_TABLE_LIST_EXPANDED =
    "border-t border-border/60 px-3 py-3 motion-reduce:transition-none motion-safe:transition-[height,opacity] motion-safe:duration-200 motion-safe:ease-out md:px-4";

export const NEXIA_DATA_TABLE_MOBILE_SORT =
    "flex w-full flex-col gap-1.5 px-3 pb-2 md:hidden";

export const NEXIA_DATA_TABLE_MOBILE_SORT_LABEL = "text-xs font-medium text-muted-foreground";

export const NEXIA_DATA_TABLE_MOBILE_SORT_SELECT =
    "min-h-touch w-full rounded-md border border-border/70 bg-background px-3 text-sm text-foreground";
