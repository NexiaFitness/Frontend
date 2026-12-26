/**
 * ClientFileMetricCard.tsx — Métrica glass de la ficha (Coherencia y Progreso).
 * Contexto: sustituye las tarjetas teñidas locales. Envuelve KPICard.
 * Notas de mantenimiento: el color vive en el tono del icono, no en el fondo.
 * @author Frontend Team
 * @since 2026-12-25
 */

import React from "react";
import {
    Activity,
    AlertTriangle,
    CheckCircle2,
    Flame,
    Gauge,
    Scale,
    Target,
    type LucideIcon,
} from "lucide-react";
import { KPICard, type KPICardColor } from "@/components/dashboard/trainer/widgets";
import type { MetricCardColor } from "@nexia/shared/types/coherence";

const COLOR_TO_KPI: Record<MetricCardColor, KPICardColor> = {
    blue: "primary",
    green: "success",
    orange: "warning",
    red: "destructive",
};

const TITLE_TO_ICON: Record<string, LucideIcon> = {
    Adherencia: Target,
    "Esfuerzo medio": Flame,
    Monotonía: Activity,
    Carga: Gauge,
    "Peso Actual": Scale,
    "IMC Actual": Activity,
    "Fatiga Promedio": Flame,
    "Nivel de Riesgo": AlertTriangle,
    "CID Total": Gauge,
    "CID Promedio": Activity,
    "Sesiones Procesadas": CheckCircle2,
};

const COLOR_TO_ICON: Record<MetricCardColor, LucideIcon> = {
    blue: Target,
    green: CheckCircle2,
    orange: Flame,
    red: AlertTriangle,
};

export interface ClientFileMetricCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    color?: MetricCardColor;
}

export const ClientFileMetricCard: React.FC<ClientFileMetricCardProps> = ({
    title,
    value,
    subtitle,
    color = "blue",
}) => (
    <KPICard
        value={value}
        trend=""
        label={title}
        description={subtitle ?? ""}
        icon={TITLE_TO_ICON[title] ?? COLOR_TO_ICON[color]}
        color={COLOR_TO_KPI[color]}
        className="h-full"
    />
);
