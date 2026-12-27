/**
 * qualityMixRingPresentation.ts — Clases y geometría de QualityMixRing.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

export const QUALITY_MIX_RING_ROOT = "flex min-w-0 items-center gap-4 sm:gap-5";
export const QUALITY_MIX_RING = "size-20 shrink-0";
export const QUALITY_MIX_RING_TRACK = "stroke-border/40";
export const QUALITY_MIX_RING_TITLE = "text-xs font-medium text-muted-foreground";
export const QUALITY_MIX_RING_LEGEND = "mt-1.5 space-y-1";
export const QUALITY_MIX_RING_ROW = "flex min-w-0 items-center gap-2 text-[13px] leading-tight";
export const QUALITY_MIX_RING_DOT = "size-2.5 shrink-0";
export const QUALITY_MIX_RING_NAME = "min-w-0 break-words font-medium text-foreground";
export const QUALITY_MIX_RING_PCT = "shrink-0 tabular-nums text-muted-foreground";

/** Separación entre tramos, en % de la vuelta. */
const SEGMENT_GAP = 2;
/** El trazo de un círculo SVG nace a las tres; un cuarto de vuelta lo sube a las doce. */
const START_AT_TOP = 25;

export interface QualityMixRingSegment {
    slug: string;
    colorHex: string;
    length: number;
    offset: number;
}

/** Tramos del anillo sobre una vuelta de 100. Reparte aunque los porcentajes no sumen 100. */
export function qualityMixRingSegments(
    items: readonly { slug: string; percentage: number; colorHex: string }[],
): QualityMixRingSegment[] {
    const visible = items.filter((item) => item.percentage > 0);
    const total = visible.reduce((sum, item) => sum + item.percentage, 0);
    const gap = visible.length > 1 ? SEGMENT_GAP : 0;
    let start = 0;
    return visible.map(({ slug, colorHex, percentage }) => {
        const share = (percentage / total) * 100;
        const segment = {
            slug,
            colorHex,
            length: Math.max(0.5, share - gap),
            offset: START_AT_TOP - start - gap / 2,
        };
        start += share;
        return segment;
    });
}
