/**
 * KPICard — KPI premium dashboard entrenador (glass + rim).
 *
 * Tokens: trainerDashboardPresentation.ts
 * La cifra no parte palabras: en dos columnas «programada» no cabe a 24 px.
 */

import React from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { cn } from "@/lib/utils";
import {
    trainerDashboardTrendIsNumeric,
    trainerDashboardTrendNumber,
    TRAINER_DASHBOARD_KPI_BODY,
    TRAINER_DASHBOARD_KPI_CARD,
    TRAINER_DASHBOARD_KPI_COLOR,
    TRAINER_DASHBOARD_KPI_DESCRIPTION,
    TRAINER_DASHBOARD_KPI_DESCRIPTION_SOLO,
    TRAINER_DASHBOARD_KPI_FOOTER_INNER,
    TRAINER_DASHBOARD_KPI_FOOTER_ROW,
    TRAINER_DASHBOARD_KPI_ICON,
    TRAINER_DASHBOARD_KPI_ICON_WRAP,
    TRAINER_DASHBOARD_KPI_LABEL,
    TRAINER_DASHBOARD_KPI_TEXT_STACK,
    TRAINER_DASHBOARD_KPI_TREND,
    TRAINER_DASHBOARD_KPI_TREND_DOWN,
    TRAINER_DASHBOARD_KPI_TREND_NEUTRAL,
    TRAINER_DASHBOARD_KPI_TREND_UP,
    TRAINER_DASHBOARD_KPI_VALUE,
} from "@/components/dashboard/trainer/trainerDashboardPresentation";
import { TRAINER_HOME_KPI_COMPACT as COMPACT } from "@/components/dashboard/trainer/trainerHomePresentation";

export type KPICardColor = "primary" | "success" | "warning" | "destructive" | "info";

interface KPICardProps {
    value: string | number;
    trend: string;
    label: string;
    description: string;
    icon: LucideIcon;
    color?: KPICardColor;
    isLoading?: boolean;
    className?: string;
    /** Bajo lg, versión corta: el Inicio la usa para que las cifras no saquen el día de la pantalla. */
    compactBelowLg?: boolean;
}

function TrendBadge({ trend, textClassName }: { trend: string; textClassName?: string }) {
    const trendNum = trainerDashboardTrendNumber(trend);
    if (trendNum == null || !trainerDashboardTrendIsNumeric(trend)) {
        return (
            <span
                className={cn(
                    TRAINER_DASHBOARD_KPI_TREND,
                    "min-w-0 shrink whitespace-normal font-medium",
                    textClassName,
                )}
            >
                <span className={TRAINER_DASHBOARD_KPI_TREND_NEUTRAL}>{trend}</span>
            </span>
        );
    }

    const trendClass =
        trendNum > 0
            ? TRAINER_DASHBOARD_KPI_TREND_UP
            : trendNum < 0
              ? TRAINER_DASHBOARD_KPI_TREND_DOWN
              : TRAINER_DASHBOARD_KPI_TREND_NEUTRAL;

    return (
        <span className={TRAINER_DASHBOARD_KPI_TREND}>
            {trendNum > 0 ? (
                <ArrowUpRight className={cn("h-3.5 w-3.5", trendClass)} aria-hidden />
            ) : trendNum < 0 ? (
                <ArrowDownRight className={cn("h-3.5 w-3.5", trendClass)} aria-hidden />
            ) : (
                <Minus className={cn("h-3.5 w-3.5", trendClass)} aria-hidden />
            )}
            <span className={trendClass}>{trend}</span>
        </span>
    );
}

export const KPICard: React.FC<KPICardProps> = ({
    value,
    trend,
    label,
    description,
    icon: Icon,
    color = "primary",
    isLoading,
    className,
    compactBelowLg = false,
}) => {
    const compact = compactBelowLg ? COMPACT : null;

    if (isLoading) {
        return (
            <div className={cn(TRAINER_DASHBOARD_KPI_CARD, compact?.shell, "animate-pulse", className)}>
                <NexiaGlassAccentRim />
                <div className={TRAINER_DASHBOARD_KPI_BODY}>
                    <div className={cn(TRAINER_DASHBOARD_KPI_TEXT_STACK, compact?.stack, "flex-1")}>
                        <div className="h-3 w-20 rounded bg-muted/50" />
                        <div className="h-8 w-14 rounded bg-muted/50" />
                        <div className={TRAINER_DASHBOARD_KPI_FOOTER_ROW}>
                            <div className="h-3 w-24 rounded bg-muted/40" />
                            <div className="h-3 w-10 rounded bg-muted/40" />
                        </div>
                    </div>
                    <div className={cn(TRAINER_DASHBOARD_KPI_ICON_WRAP, compact?.icon, "size-10 animate-pulse bg-muted/40")} />
                </div>
            </div>
        );
    }

    const hasTrend = trend.length > 0;

    return (
        <article className={cn(TRAINER_DASHBOARD_KPI_CARD, compact?.shell, className)}>
            <NexiaGlassAccentRim />
            <div className={TRAINER_DASHBOARD_KPI_BODY}>
                <div className={cn(TRAINER_DASHBOARD_KPI_TEXT_STACK, compact?.stack)}>
                    <p className={cn(TRAINER_DASHBOARD_KPI_LABEL, compact?.label)}>{label}</p>
                    <p
                        className={cn(
                            TRAINER_DASHBOARD_KPI_VALUE,
                            compact?.value,
                            "break-normal max-sm:text-xl",
                        )}
                    >
                        {value}
                    </p>
                    {hasTrend ? (
                        <div className={TRAINER_DASHBOARD_KPI_FOOTER_ROW}>
                            <span className={TRAINER_DASHBOARD_KPI_FOOTER_INNER}>
                                <span className={cn(TRAINER_DASHBOARD_KPI_DESCRIPTION, compact?.description)}>
                                    {description}
                                </span>
                                <TrendBadge trend={trend} textClassName={compact?.trendText} />
                            </span>
                        </div>
                    ) : (
                        <p className={cn(TRAINER_DASHBOARD_KPI_DESCRIPTION_SOLO, compact?.description)}>{description}</p>
                    )}
                </div>
                <div className={cn(TRAINER_DASHBOARD_KPI_ICON_WRAP, compact?.icon, TRAINER_DASHBOARD_KPI_COLOR[color])}>
                    <Icon className={TRAINER_DASHBOARD_KPI_ICON} aria-hidden />
                </div>
            </div>
        </article>
    );
};