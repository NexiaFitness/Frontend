/**
 * fatigueRiskLabel.ts — Texto visible del nivel de riesgo de fatiga (enum del backend).
 */

import type { RiskLevel } from "../../types/training";

export function fatigueRiskLabel(level: RiskLevel | null | undefined): string {
    if (!level) return "—";
    if (level === "high") return "Alto";
    if (level === "medium") return "Medio";
    return "Bajo";
}
