/**
 * sessionValidationReviewPresentation.ts — Tarjetas de validación en página Revisión (premium).
 *
 * Sin border-l grueso; glass + rim.
 */

import { cn } from "@/lib/utils";
import {
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
} from "@/components/ui/surface/glassSurfacePresentation";
import { NEXIA_PORTAL_PAGE_EYEBROW } from "@/components/athlete/account/athleteSettingsPresentation";

export const SESSION_VALIDATION_REVIEW_GRID = cn(
    "grid grid-cols-1 gap-4 md:gap-5",
    "md:grid-cols-2",
);

export const SESSION_VALIDATION_INSIGHT_CARD = cn(
    NEXIA_GLASS_CARD,
    NEXIA_GLASS_CARD_DESKTOP,
    "relative overflow-hidden",
);

export const SESSION_VALIDATION_INSIGHT_HEADER = cn(
    "relative z-[1] flex items-center justify-between gap-3 border-b border-border/50 px-4 py-3 sm:px-5",
);

export const SESSION_VALIDATION_INSIGHT_TITLE = "text-sm font-semibold text-foreground";

export const SESSION_VALIDATION_INSIGHT_BODY = "relative z-[1] space-y-4 p-4 sm:p-5";

export const SESSION_VALIDATION_VOLUME_FULL = "md:col-span-2";

export const SESSION_VALIDATION_PATTERN_TILE = cn(
    "rounded-lg border border-border/45 bg-surface-2/40 px-3 py-2.5 backdrop-blur-sm",
);

export const SESSION_VALIDATION_PATTERN_TILE_LABEL = cn(
    NEXIA_PORTAL_PAGE_EYEBROW,
    "mb-1.5 block text-[10px]",
);

export const SESSION_VALIDATION_NOT_APPLICABLE = cn(
    SESSION_VALIDATION_INSIGHT_CARD,
    "relative p-4 sm:p-5",
);
