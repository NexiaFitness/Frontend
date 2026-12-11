/**
 * orgHomeCentersPresentation.ts — Bloque «Tus centros» en Inicio empresa (spec 14 fase 2).
 */

import { cn } from "@/lib/utils";
import { NEXIA_GLASS_CARD, NEXIA_GLASS_CARD_DESKTOP } from "@/components/ui/surface/glassSurfacePresentation";
import {
    ORG_PORTAL_BLOCK,
    ORG_PORTAL_BLOCK_BODY,
    ORG_PORTAL_BLOCK_HEAD,
    ORG_PORTAL_BLOCK_TITLE,
    ORG_PORTAL_META,
    ORG_PORTAL_HEADER_LINK,
    ORG_PORTAL_SECTION_HEAD,
} from "./organizationPortalPresentation";

export const ORG_HOME_CENTERS_TITLE = "Tus centros";

export const ORG_HOME_COMPARE_CENTERS = "Comparar centros";

export const ORG_HOME_OPEN_CENTER = "Abrir centro";

export { ORG_SIDEBAR_MAX_CENTER_ROWS as ORG_HOME_MAX_CENTER_CARDS } from "./orgCentersPresentation";

/** Contenedor de sección: misma regla que el resto de bloques del portal. */
export const ORG_HOME_CENTERS_BLOCK = ORG_PORTAL_BLOCK;

export const ORG_HOME_CENTERS_HEAD = ORG_PORTAL_BLOCK_HEAD;

export const ORG_HOME_CENTERS_BODY = ORG_PORTAL_BLOCK_BODY;

export const ORG_HOME_CENTERS_SECTION_TITLE = ORG_PORTAL_BLOCK_TITLE;

export const ORG_HOME_CENTERS_GRID = "grid grid-cols-1 items-stretch gap-3 md:grid-cols-2";

/** Tarjeta sede: el mismo cristal y el mismo ribete que el resto de tarjetas de Inicio. */
export const ORG_HOME_CENTER_CARD = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "flex h-full min-h-0 flex-col gap-3 p-4 transition-colors hover:bg-background/25",
);

export const ORG_HOME_CENTER_CARD_HEAD = cn(ORG_PORTAL_SECTION_HEAD, "items-center");

export const ORG_HOME_CENTER_CARD_TITLE = "text-sm font-semibold text-foreground";

export const ORG_HOME_CENTER_OPEN = ORG_PORTAL_HEADER_LINK;

export const ORG_HOME_CENTER_SUBLINE = ORG_PORTAL_META;

/**
 * Dos por dos hasta que la tarjeta es ancha. Desde `md` hay dos tarjetas
 * en fila; cuatro cifras a partir de `sm` las partía («Sin datos»).
 */
export const ORG_HOME_CENTER_METRICS = "grid grid-cols-2 gap-3 lg:grid-cols-4";

export const ORG_HOME_CENTER_METRIC_LABEL = "mt-0.5 text-xs text-muted-foreground";

export const ORG_HOME_CENTER_METRIC_VALUE = "text-lg font-semibold tabular-nums";

export const ORG_HOME_SEE_ALL_CENTERS_PREFIX = "Ver todos";