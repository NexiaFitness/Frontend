/**
 * progressTrendLabel.ts — Texto visible de ProgressAnalytics.progress_trend (enum del backend).
 */

import type { ProgressTrend } from "../../types/progress";

const PROGRESS_TREND_LABELS: Record<ProgressTrend, string> = {
    gaining_weight: "Tendencia al alza",
    losing_weight: "Tendencia a la baja",
    maintaining_weight: "Mantenimiento",
    stable: "Estable",
};

export function progressTrendLabel(trend: ProgressTrend | null | undefined): string | null {
    if (!trend) return null;
    return PROGRESS_TREND_LABELS[trend] ?? null;
}
