/**
 * orgSupervisionMetricPresentation.ts — Clases UI para cifras de supervisión (PD-DIR-01).
 * Contexto: Inicio, «Tus centros», tabla /centros. El tono de negocio viene de orgSupervisionCopy.
 */

import { NEXIA_KPI_VALUE_TONE } from "@/components/ui/cards/nexiaKpiCardPresentation";
import type { BadgeVariant } from "@/components/ui/Badge";
import type { OrgFigureTone } from "./orgSupervisionCopy";

const ORG_FIGURE_AS_NEXIA = {
    neutral: "neutral",
    success: "success",
    warning: "warning",
    destructive: "destructive",
} as const;

/** Mini-métricas (centros / tablas): neutro en primer plano, resto semántico. */
export function orgSupervisionMetricValueClass(tone: OrgFigureTone): string {
    return NEXIA_KPI_VALUE_TONE[ORG_FIGURE_AS_NEXIA[tone]];
}

/** Badge de conteo «requieren atención» en tablas (no usa rim de KPI). */
export function orgSupervisionAttentionBadgeVariant(tone: OrgFigureTone): BadgeVariant {
    if (tone === "destructive") return "destructive";
    if (tone === "warning") return "subtle-warning";
    return "subtle-success";
}