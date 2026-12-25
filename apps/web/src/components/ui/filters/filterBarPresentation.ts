/**
 * filterBarPresentation.ts — Colocación de la barra de filtros del portal.
 * Contexto: F1-UI0. El orden es siempre el mismo: buscador, segmento, selectores, limpiar y recuento.
 * Notas de mantenimiento: la barra no lee la URL. Quien llama guarda los valores y, en P5b, los sincroniza con la query.
 * @author Frontend Team
 * @since 2026-12-02
 */

export const NEXIA_FILTER_BAR = "flex w-full min-w-0 flex-col gap-3 md:flex-row md:flex-wrap md:items-end";

export const NEXIA_FILTER_SEARCH = "w-full min-w-0 md:max-w-sm";

export const NEXIA_FILTER_SEGMENTS = "w-full min-w-0";

export const NEXIA_FILTER_FIELDS = "flex w-full min-w-0 flex-col gap-3 md:flex-row md:flex-wrap md:items-end";

export const NEXIA_FILTER_SELECT = "w-full min-w-0 md:w-56";

export const NEXIA_FILTER_CLEAR = "min-h-touch w-full md:h-9 md:w-auto md:min-h-0";

export const NEXIA_FILTER_RESULT = "text-sm text-muted-foreground";

/** 44 px en móvil; desde tablet, la misma altura que «Limpiar». */
export const NEXIA_FILTER_SELECT_TRIGGER = "min-h-touch md:min-h-0";

export const NEXIA_FILTER_SHEET_TRIGGER = "min-h-touch w-full lg:hidden";
