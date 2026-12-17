/**
 * athleteProgressBodyPresentation.ts — Copy y tokens C5 tests físicos y composición en V10.
 */

import { cn } from "@/lib/utils";
import { ATHLETE_SETTINGS_CARD } from "@/components/athlete/account/athleteSettingsPresentation";
import { formatAthleteDateLong } from "@nexia/shared/utils/athlete/athleteSessionUtils";
import type {
    AthleteBodySnapshot,
    AthletePhysicalTestCard,
} from "@nexia/shared/utils/athlete/athleteProgressBodyRead";

export const ATHLETE_PHYSICAL_TESTS_TITLE = "Tests físicos";
export const ATHLETE_PHYSICAL_TESTS_SUBTITLE = "Tu último resultado en cada prueba";

export const ATHLETE_BODY_LABEL = "Composición";
export const ATHLETE_BODY_TITLE = "Composición corporal";
export const ATHLETE_BODY_WEIGHT_TREND_TITLE = "Evolución de peso";

export const ATHLETE_PROGRESS_BODY_SECTION = "space-y-3";

export const ATHLETE_PHYSICAL_TESTS_LIST = cn(
    ATHLETE_SETTINGS_CARD,
    "relative overflow-hidden",
);

export const ATHLETE_PHYSICAL_TEST_ROW = "flex min-h-touch-athlete items-center gap-4 px-4 py-4";

export const ATHLETE_PHYSICAL_TEST_VALUE =
    "text-xl font-semibold tabular-nums tracking-tight leading-snug text-foreground";

export const ATHLETE_PHYSICAL_TEST_UNIT = "text-sm font-normal text-muted-foreground";

export const ATHLETE_PHYSICAL_TEST_SPARKLINE = "h-10 w-24 shrink-0";

export const ATHLETE_BODY_METRIC_GRID = "grid gap-3";

export const ATHLETE_BODY_METRIC_TILE = cn(
    "rounded-xl border border-border/60 bg-background/30 px-3 py-3",
);

export const ATHLETE_BODY_METRIC_LABEL = "text-caption text-muted-foreground";

export type AthleteTestDeltaTone = "success" | "muted";

const TONE_CLASS: Record<AthleteTestDeltaTone, string> = {
    success: "text-success",
    muted: "text-muted-foreground",
};

export function athleteTestDeltaToneClass(tone: AthleteTestDeltaTone): string {
    return TONE_CLASS[tone];
}

function signed(value: number): string {
    return `${value > 0 ? "+" : ""}${value}`;
}

export function athletePhysicalTestDeltaCopy(card: AthletePhysicalTestCard): {
    text: string;
    tone: AthleteTestDeltaTone;
} {
    if (card.delta == null) return { text: "Primer registro", tone: "muted" };
    if (card.delta === 0) return { text: "Igual que la vez anterior", tone: "muted" };
    if (card.improved) {
        return { text: `Mejoraste ${Math.abs(card.delta)} ${card.unit}`.trim(), tone: "success" };
    }
    return { text: `${signed(card.delta)} ${card.unit} vs. la vez anterior`.trim(), tone: "muted" };
}

export function athleteBodySubtitle(snapshot: AthleteBodySnapshot | null): string {
    if (!snapshot) return "Lo registra tu entrenador en el centro";
    return `Última medición · ${formatAthleteDateLong(snapshot.dateIso)}`;
}

export interface AthleteBodyMetricTile {
    key: string;
    label: string;
    value: string;
    suffix?: string;
}

export function athleteBodyMetricTiles(snapshot: AthleteBodySnapshot | null): AthleteBodyMetricTile[] {
    if (!snapshot) return [];
    const tiles: AthleteBodyMetricTile[] = [];
    if (snapshot.weightKg != null) {
        tiles.push({ key: "weight", label: "Peso", value: String(snapshot.weightKg), suffix: "kg" });
    }
    if (snapshot.imc != null) {
        tiles.push({ key: "imc", label: "IMC", value: snapshot.imc.toFixed(1) });
    }
    if (snapshot.bodyFatPercentage != null) {
        tiles.push({
            key: "fat",
            label: "Grasa corporal",
            value: String(snapshot.bodyFatPercentage),
            suffix: "%",
        });
    }
    return tiles;
}

const METRIC_GRID_COLS: Record<number, string> = {
    1: "grid-cols-1",
    2: "grid-cols-2",
    3: "grid-cols-3",
};

export function athleteBodyMetricGridClass(count: number): string {
    return cn(ATHLETE_BODY_METRIC_GRID, METRIC_GRID_COLS[count] ?? "grid-cols-3");
}
