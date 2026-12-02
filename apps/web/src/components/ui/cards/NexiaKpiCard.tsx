/**
 * NexiaKpiCard.tsx — Indicador de una cifra, con tono, sobre cristal y rim.
 * Contexto: F1-UI0. P5b lo usa en la fila de Inicio. El KPICard del entrenador no se toca.
 * Notas de mantenimiento: el tono colorea el número y el icono. No hay flecha de tendencia ni elevación al pasar el cursor.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { NEXIA_TONE_ICON, type NexiaTone } from "@/components/ui/tone";
import {
    NEXIA_KPI_CARD,
    NEXIA_KPI_ICON_WRAP,
    NEXIA_KPI_LABEL,
    NEXIA_KPI_META,
    NEXIA_KPI_VALUE,
    NEXIA_KPI_VALUE_TONE,
} from "./nexiaKpiCardPresentation";

export interface NexiaKpiCardProps {
    label: string;
    value: string;
    meta?: string;
    tone?: NexiaTone;
    icon?: LucideIcon;
    className?: string;
}

export const NexiaKpiCard: React.FC<NexiaKpiCardProps> = ({
    label,
    value,
    meta,
    tone = "neutral",
    icon: Icon,
    className,
}) => (
    <article className={cn(NEXIA_KPI_CARD, className)}>
        <NexiaGlassAccentRim />
        <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
                <p className={NEXIA_KPI_LABEL}>{label}</p>
                <p className={cn(NEXIA_KPI_VALUE, NEXIA_KPI_VALUE_TONE[tone])}>{value}</p>
                {meta ? <p className={NEXIA_KPI_META}>{meta}</p> : null}
            </div>
            {Icon ? (
                <div className={cn(NEXIA_KPI_ICON_WRAP, NEXIA_TONE_ICON[tone])} aria-hidden="true">
                    <Icon />
                </div>
            ) : null}
        </div>
    </article>
);
