/**
 * orgComparePresentation.ts — Clases de la tabla de centros y entrenadores y del comparador.
 * Contexto: la tarjeta tiene p-4; la rejilla del comparador se queda dentro.
 * Notas de mantenimiento: por debajo de md manda la lista por dato (design/platform/07 §4.5).
 * @author Frontend Team
 * @since 2026-12-22
 */

/** 44 px en táctil; en escritorio, el alto normal del botón. */
export const ORG_COMPARE_ACTION = "min-h-touch md:min-h-0";

export const ORG_COMPARE_HEAD = "flex min-w-0 items-center justify-between gap-3";

export const ORG_COMPARE_NAME_LINK =
    "inline-flex min-h-touch items-center font-medium text-primary hover:underline md:min-h-0";

export const ORG_COMPARE_PICK =
    "inline-flex min-h-touch cursor-pointer items-center gap-3 font-medium text-foreground md:min-h-0";

export const ORG_COMPARE_PICK_INPUT =
    "size-4 shrink-0 cursor-pointer rounded border-border bg-surface-2 text-primary focus:ring-primary focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50";

export const ORG_COMPARE_PICK_BAR =
    "flex flex-col gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between";

export const ORG_COMPARATOR_TOOLBAR = "flex flex-wrap items-center justify-between gap-3";

export const ORG_COMPARATOR_PANEL = "hidden w-full min-w-0 overflow-x-auto md:block";

export const ORG_COMPARATOR_TABLE = "w-full table-fixed border-collapse text-left text-sm";

export const ORG_COMPARATOR_HEAD_CELL =
    "border-b border-l border-border/60 px-3 py-2 align-top text-sm font-medium";

export const ORG_COMPARATOR_LABEL_CELL =
    "w-40 border-b border-border/60 py-3 pr-3 text-left align-top text-sm font-normal text-muted-foreground";

export const ORG_COMPARATOR_CELL = "border-b border-l border-border/60 px-3 py-3 align-top";

/** Junto al nombre que quita. 44 px en táctil; 24 px con ratón. */
export const ORG_COMPARATOR_REMOVE =
    "size-11 shrink-0 border border-border text-foreground hover:border-primary/60 md:size-6";

export const ORG_COMPARATOR_PEOPLE = "divide-y divide-border/60";

export const ORG_COMPARATOR_PERSON = "flex items-center justify-between gap-3 py-2";

export const ORG_COMPARATOR_LIST = "flex flex-col gap-4 md:hidden";

export const ORG_COMPARATOR_LIST_TITLE = "border-t border-border/60 pt-3 text-sm font-medium text-foreground";

export const ORG_COMPARATOR_LIST_ROW =
    "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 py-2 text-sm text-muted-foreground";

export const ORG_COMPARATOR_LIST_BAR = "col-span-2 h-1.5";
