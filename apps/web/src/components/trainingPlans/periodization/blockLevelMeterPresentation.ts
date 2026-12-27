/**
 * blockLevelMeterPresentation.ts — Medidor volumen/intensidad (1–10) estilo glass.
 */

import { cn } from "@/lib/utils";

export type BlockLevelMeterTone = "volume" | "intensity";

export const BLOCK_LEVEL_METER_TRACK_CLASS = cn(
    "h-2 w-full overflow-hidden rounded-full",
    "border border-border/45 bg-surface-2/70",
);

export const BLOCK_LEVEL_METER_FILL_CLASS: Record<BlockLevelMeterTone, string> = {
    volume: cn(
        "bg-gradient-to-r from-primary/25 via-primary/45 to-primary/60",
        "shadow-[inset_0_1px_0_hsl(var(--primary)/0.25)]",
    ),
    intensity: cn(
        "bg-gradient-to-r from-warning/25 via-warning/45 to-warning/60",
        "shadow-[inset_0_1px_0_hsl(var(--warning)/0.25)]",
    ),
};

export const BLOCK_LEVEL_METER_VALUE_CLASS: Record<BlockLevelMeterTone, string> = {
    volume: "text-primary font-bold tabular-nums",
    intensity: "text-warning font-bold tabular-nums",
};

export const BLOCK_LEVEL_METER_PREFIX_CLASS =
    "text-[11px] text-muted-foreground leading-tight";

export const BLOCK_LEVEL_METER_QUALITATIVE_CLASS =
    "text-[11px] font-medium leading-tight";

/** Altura del thumb (h-3.5); la pista sigue siendo h-2 dentro del input. */
export const BLOCK_LEVEL_METER_RANGE_WRAP =
    "flex h-3.5 w-full items-center";

/** Una línea: nombre, barra y cifra. */
export const BLOCK_LEVEL_METER_INLINE_CLASS =
    "grid grid-cols-[4.75rem_minmax(0,1fr)_1.5rem] items-center gap-2 sm:gap-3";

export const BLOCK_LEVEL_METER_INLINE_NAME_CLASS = "text-[13px] font-medium text-foreground";

/** La zona que se puede arrastrar mide 44 px en táctil; la pista sigue fina. */
export const BLOCK_LEVEL_METER_RANGE_WRAP_INLINE = "relative h-11 w-full lg:h-8";

export const BLOCK_LEVEL_METER_RANGE_INLINE =
    "h-full rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40";

/** Raya de referencia: sobresale de la pista para verse también bajo el relleno. */
export const BLOCK_LEVEL_METER_MARK_CLASS = cn(
    "pointer-events-none absolute top-1/2 z-0 h-4 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full",
    "bg-foreground/60",
);

/** El centro del tirador (h-3.5) no llega a los extremos: la raya sigue el mismo recorrido. */
export function blockLevelMeterMarkStyle(ratio: number): { left: string } {
    const clamped = Math.min(1, Math.max(0, ratio));
    return { left: `calc(0.4375rem + (100% - 0.875rem) * ${clamped})` };
}

export const BLOCK_LEVEL_METER_RANGE_BASE_CLASS = cn(
    "absolute inset-0 z-[1] h-2 w-full cursor-pointer appearance-none bg-transparent",
    "[&::-webkit-slider-runnable-track]:bg-transparent",
    "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5",
    "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-background/80",
    "[&::-moz-range-track]:bg-transparent",
    "[&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0",
    "disabled:cursor-not-allowed disabled:opacity-60",
);

export function blockLevelMeterRangeClass(tone: BlockLevelMeterTone): string {
    const thumb =
        tone === "volume"
            ? "[&::-webkit-slider-thumb]:bg-primary [&::-moz-range-thumb]:bg-primary"
            : "[&::-webkit-slider-thumb]:bg-warning [&::-moz-range-thumb]:bg-warning";

    const thumbGlow =
        tone === "volume"
            ? "[&::-webkit-slider-thumb]:shadow-[0_0_10px_-2px_hsl(var(--primary)/0.45)]"
            : "[&::-webkit-slider-thumb]:shadow-[0_0_10px_-2px_hsl(var(--warning)/0.45)]";

    return cn(BLOCK_LEVEL_METER_RANGE_BASE_CLASS, thumbGlow, thumb);
}
