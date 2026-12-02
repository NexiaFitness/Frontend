/**
 * dataTablePresentation.ts — Prioridad de columnas y superficies de la tabla genérica.
 * Contexto: F1-UI0. Por debajo de md la lista sustituye a la tabla. La prioridad 2 entra con la tabla; la 3, desde xl.
 * Notas de mantenimiento: un solo cristal por superficie, no uno por fila. El enlace de la fila se estira sobre el tr; el tr tiene que ser el ancestro posicionado. La cabecera usa text-xs: text-caption, dentro de cn(), se pierde junto a un color de texto.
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

export const NEXIA_DATA_TABLE_LIST = cn(NEXIA_GLASS_CARD, "relative md:hidden");

export const NEXIA_DATA_TABLE_PANEL = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative hidden w-full min-w-0 md:block",
);

export const NEXIA_DATA_TABLE = "w-full border-collapse text-left";

export const NEXIA_DATA_TABLE_HEAD_CELL =
    "border-b border-border/70 px-3 py-2 text-left align-middle text-xs font-semibold uppercase tracking-wide text-muted-foreground";

export const NEXIA_DATA_TABLE_SORT_BUTTON =
    "min-h-touch w-full justify-start px-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground hover:bg-primary/10 hover:text-foreground md:min-h-0";

export const NEXIA_DATA_TABLE_CELL =
    "border-b border-border/60 px-3 py-3 align-middle text-sm text-foreground";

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

export const NEXIA_DATA_TABLE_LIST_PRIMARY = "w-full min-w-0 truncate text-sm font-medium text-foreground";

export const NEXIA_DATA_TABLE_LIST_META = "w-full min-w-0 truncate text-sm text-muted-foreground";

export const NEXIA_DATA_TABLE_BODY = "[&>tr:last-child>td]:border-b-0";
