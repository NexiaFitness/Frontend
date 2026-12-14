/**
 * nexiaKpiCardPresentation.ts — Reexporta tokens KPI compartidos + alias portal.
 */

export {
    KPI_CARD_BODY as NEXIA_KPI_BODY,
    KPI_CARD_DESCRIPTION as NEXIA_KPI_META,
    KPI_CARD_GRID as NEXIA_KPI_GRID,
    KPI_CARD_GRID_CELL as NEXIA_KPI_GRID_CELL,
    KPI_CARD_ICON as NEXIA_KPI_ICON,
    KPI_CARD_ICON_TONE as NEXIA_KPI_ICON_TONE,
    KPI_CARD_ICON_WRAP as NEXIA_KPI_ICON_WRAP,
    KPI_CARD_LABEL as NEXIA_KPI_LABEL,
    KPI_CARD_SHELL_HOVER as NEXIA_KPI_CARD,
    KPI_CARD_TEXT_STACK as NEXIA_KPI_TEXT_STACK,
    KPI_CARD_VALUE as NEXIA_KPI_VALUE,
    KPI_VALUE_TONE as NEXIA_KPI_VALUE_TONE,
} from "./kpiCardPresentation";

/** Misma flecha que la tarjeta del entrenador. El cero no se pinta. */
export const NEXIA_KPI_TREND =
    "inline-flex min-w-0 shrink-0 items-center gap-1 text-xs font-semibold tabular-nums";
export const NEXIA_KPI_TREND_UP = "text-success";
export const NEXIA_KPI_TREND_DOWN = "text-destructive";
export const NEXIA_KPI_TREND_NEUTRAL = "text-muted-foreground";