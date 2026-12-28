/**
 * athleteRunEffortPresentation.ts — Tokens y copy del control de esfuerzo del run.
 * Reutiliza la escala de valoración; el toque mínimo del atleta es 48 px.
 */

import { cn } from "@/lib/utils";
import {
    ATHLETE_RATING_SEGMENT,
    ATHLETE_RATING_SEGMENT_FILLED,
    ATHLETE_RATING_SEGMENT_SELECTED,
} from "@/components/athlete/feedback/athleteRatingPresentation";

export const ATHLETE_RUN_EFFORT_QUESTION = "text-sm font-medium text-foreground";

export const ATHLETE_RUN_EFFORT_OPTIONAL = "text-xs text-muted-foreground";

export const ATHLETE_RUN_EFFORT_SEGMENT = cn(
    ATHLETE_RATING_SEGMENT,
    "min-h-touch-athlete h-12"
);

export const ATHLETE_RUN_EFFORT_SEGMENT_FILLED = ATHLETE_RATING_SEGMENT_FILLED.warning;

export const ATHLETE_RUN_EFFORT_SEGMENT_SELECTED = ATHLETE_RATING_SEGMENT_SELECTED.warning;

export const ATHLETE_RUN_EFFORT_RIR_ROW = "grid grid-cols-6 gap-1";

export const ATHLETE_RUN_EFFORT_RPE_GRID =
    "grid grid-cols-5 gap-1 md:grid-cols-10";

export const ATHLETE_RUN_EFFORT_FOLD_BUTTON = cn(
    "inline-flex min-h-touch-athlete w-full items-center justify-center rounded-lg",
    "border border-border/70 bg-surface-2/40 px-3 text-sm font-medium text-foreground"
);

export const ATHLETE_RUN_PCT_HINT = "text-sm text-muted-foreground";

export const ATHLETE_RUN_PCT_STALE =
    "text-sm text-warning";
