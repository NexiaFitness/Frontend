/**
 * NexiaKpiCard.tsx — KPI glass compartido (portal empresa, admin, etc.).
 * Paridad visual con KPICard del entrenador; tokens en kpiCardPresentation.ts.
 */

import React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import type { NexiaTone } from "@/components/ui/tone";
import {
    NEXIA_KPI_BODY,
    NEXIA_KPI_CARD,
    NEXIA_KPI_ICON,
    NEXIA_KPI_ICON_TONE,
    NEXIA_KPI_ICON_WRAP,
    NEXIA_KPI_LABEL,
    NEXIA_KPI_META,
    NEXIA_KPI_TEXT_STACK,
    NEXIA_KPI_VALUE,
} from "./nexiaKpiCardPresentation";

export interface NexiaKpiCardProps {
    label: string;
    value: string;
    meta?: string;
    tone?: NexiaTone;
    icon?: LucideIcon;
    className?: string;
    /** Sustituye el primer plano de la cifra. La atención de empresa lo usa. */
    valueClassName?: string;
}

export const NexiaKpiCard: React.FC<NexiaKpiCardProps> = ({
    label,
    value,
    meta,
    tone = "neutral",
    icon: Icon,
    className,
    valueClassName,
}) => (
    <article className={cn(NEXIA_KPI_CARD, className)}>
        <NexiaGlassAccentRim />
        <div className={NEXIA_KPI_BODY}>
            <div className={NEXIA_KPI_TEXT_STACK}>
                <p className={NEXIA_KPI_LABEL}>{label}</p>
                <p className={cn(NEXIA_KPI_VALUE, valueClassName)}>{value}</p>
                {meta ? <p className={NEXIA_KPI_META}>{meta}</p> : null}
            </div>
            {Icon ? (
                <div className={cn(NEXIA_KPI_ICON_WRAP, NEXIA_KPI_ICON_TONE[tone])} aria-hidden="true">
                    <Icon className={NEXIA_KPI_ICON} />
                </div>
            ) : null}
        </div>
    </article>
);