/**
 * NexiaKpiCard.tsx — KPI glass compartido (portal empresa, admin, etc.).
 * Paridad visual con KPICard del entrenador; tokens en kpiCardPresentation.ts.
 */

import React from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import type { NexiaTone } from "@/components/ui/tone";
import {
    NEXIA_KPI_BODY,
    NEXIA_KPI_CAPTION,
    NEXIA_KPI_CAPTION_FULL,
    NEXIA_KPI_CAPTION_FULL_YEAR,
    NEXIA_KPI_CAPTION_SHORT,
    NEXIA_KPI_CAPTION_SHORT_YEAR,
    NEXIA_KPI_CARD,
    NEXIA_KPI_ICON,
    NEXIA_KPI_ICON_TONE,
    NEXIA_KPI_ICON_WRAP,
    NEXIA_KPI_LABEL,
    NEXIA_KPI_META,
    NEXIA_KPI_TEXT_STACK,
    NEXIA_KPI_TREND,
    NEXIA_KPI_TREND_DOWN,
    NEXIA_KPI_TREND_NEUTRAL,
    NEXIA_KPI_TREND_UP,
    NEXIA_KPI_VALUE,
} from "./nexiaKpiCardPresentation";

export interface NexiaKpiTrend {
    arrow: "up" | "down" | null;
    label: string;
}

export interface NexiaKpiCardProps {
    label: string;
    value: string;
    meta?: string;
    /** Línea pequeña bajo la cifra. No es una flecha ni un cambio. */
    caption?: string;
    /** La misma línea sin fechas, cuando la fecha no cabe en una línea. */
    captionCompact?: string;
    tone?: NexiaTone;
    icon?: LucideIcon;
    className?: string;
    /** Sustituye el primer plano de la cifra. La atención de empresa lo usa. */
    valueClassName?: string;
    /**
     * Centra el bloque de texto en la altura de la fila.
     * El icono sigue fijo en la esquina. La tercera línea se reserva
     * aunque no haya texto, para que la cifra no cambie de sitio.
     */
    center?: boolean;
    /** Número con flecha, o una frase sin flecha. Vacío no pinta nada. */
    trend?: NexiaKpiTrend;
}

/** El año en los dos lados alarga la línea. «28» no cuenta. */
function captionCrossesYear(caption: string): boolean {
    return /\d{4}/.test(caption);
}

function CaptionLine({ caption, captionCompact }: { caption?: string; captionCompact?: string }) {
    if (caption == null && captionCompact == null) return null;
    if (captionCompact == null || caption == null || captionCompact === caption) {
        const text = caption ?? captionCompact;
        return text != null ? <p className={NEXIA_KPI_META}>{text}</p> : null;
    }
    const year = captionCrossesYear(caption);
    return (
        <p className={cn(NEXIA_KPI_META, NEXIA_KPI_CAPTION)}>
            <span className={year ? NEXIA_KPI_CAPTION_SHORT_YEAR : NEXIA_KPI_CAPTION_SHORT}>{captionCompact}</span>
            <span className={year ? NEXIA_KPI_CAPTION_FULL_YEAR : NEXIA_KPI_CAPTION_FULL}>{caption}</span>
        </p>
    );
}

function KpiTrend({ trend }: { trend: NexiaKpiTrend }) {
    const tone =
        trend.arrow === "up"
            ? NEXIA_KPI_TREND_UP
            : trend.arrow === "down"
              ? NEXIA_KPI_TREND_DOWN
              : NEXIA_KPI_TREND_NEUTRAL;
    return (
        <p className={NEXIA_KPI_TREND}>
            {trend.arrow === "up" ? (
                <ArrowUpRight className={cn("h-3.5 w-3.5", tone)} aria-hidden />
            ) : trend.arrow === "down" ? (
                <ArrowDownRight className={cn("h-3.5 w-3.5", tone)} aria-hidden />
            ) : null}
            <span className={tone}>{trend.label}</span>
        </p>
    );
}

export const NexiaKpiCard: React.FC<NexiaKpiCardProps> = ({
    label,
    value,
    meta,
    caption,
    captionCompact,
    tone = "neutral",
    icon: Icon,
    className,
    valueClassName,
    trend,
    center = false,
}) => (
    <article className={cn(NEXIA_KPI_CARD, center && "justify-center", className)}>
        <NexiaGlassAccentRim />
        <div className={NEXIA_KPI_BODY}>
            <div className={NEXIA_KPI_TEXT_STACK}>
                <p className={NEXIA_KPI_LABEL}>{label}</p>
                <p className={cn(NEXIA_KPI_VALUE, valueClassName)}>{value}</p>
                {center ? (
                    <div className="flex min-h-5 flex-col">
                        {meta ? <p className={NEXIA_KPI_META}>{meta}</p> : null}
                        <CaptionLine caption={caption} captionCompact={captionCompact} />
                    </div>
                ) : (
                    <>
                        {meta ? <p className={NEXIA_KPI_META}>{meta}</p> : null}
                        <CaptionLine caption={caption} captionCompact={captionCompact} />
                    </>
                )}
                {trend ? <KpiTrend trend={trend} /> : null}
            </div>
            {Icon ? (
                <div className={cn(NEXIA_KPI_ICON_WRAP, NEXIA_KPI_ICON_TONE[tone])} aria-hidden="true">
                    <Icon className={NEXIA_KPI_ICON} />
                </div>
            ) : null}
        </div>
    </article>
);