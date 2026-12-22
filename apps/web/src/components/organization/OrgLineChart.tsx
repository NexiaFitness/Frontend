/**
 * OrgLineChart.tsx — Una línea con área, el mismo primario del progreso.
 * Dos días no llegan aquí: quien llama pide antes seriesCanDraw.
 * Las fechas del eje salen del ancho real del gráfico: en móvil caben menos.
 * Un null corta la línea. El eje no se acerca para exagerar un cambio pequeño.
 */

import { useId, useState } from "react";
import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { OrgSeriesPoint } from "@nexia/shared";
import { AthleteProgressChartTooltip } from "@/components/athlete/progress/AthleteProgressChartTooltip";
import { axisLabelCount, evenAxisLabels, weekLabel } from "./orgEvolutionCopy";
import { windowDayLabel } from "./orgWindowCopy";
import {
    ATHLETE_CHART_AXIS,
    ATHLETE_CHART_GRID_STROKE,
    ATHLETE_CHART_MARGIN,
    ATHLETE_PROGRESS_CHART_HEIGHT,
    ORG_EVOLUTION_CHART,
    ORG_EVOLUTION_STROKE,
} from "./orgEvolutionPresentation";

type ChartUnit = "count" | "percent";

const UNIT_CAPTION: Record<ChartUnit, string> = {
    count: "Clientes activos",
    percent: "Cumplimiento",
};

export function OrgLineChart({
    points,
    unit,
    filled = true,
    label,
    height = ATHLETE_PROGRESS_CHART_HEIGHT,
}: {
    points: OrgSeriesPoint[];
    unit: ChartUnit;
    filled?: boolean;
    /** Nombre accesible. Los números van en texto al lado, no solo en el dibujo. */
    label: string;
    height?: number;
}) {
    const gradientId = useId().replace(/:/g, "");
    const [width, setWidth] = useState(0);
    const valued = points.filter((point) => point.value != null).length;
    const data = points.map((point) => ({
        label: axisLabel(point),
        tip: tipLabel(point, unit),
        value: point.value == null ? null : scaled(point.value, unit),
    }));
    const domain = yDomain(
        data.flatMap((row) => (row.value == null ? [] : [row.value])),
        unit,
    );
    return (
        <div className={ORG_EVOLUTION_CHART} role="img" aria-label={label}>
            <ResponsiveContainer width="100%" height={height} onResize={setWidth}>
                <ComposedChart data={data} margin={ATHLETE_CHART_MARGIN}>
                    <defs>
                        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={ORG_EVOLUTION_STROKE} stopOpacity={0.32} />
                            <stop offset="100%" stopColor={ORG_EVOLUTION_STROKE} stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid stroke={ATHLETE_CHART_GRID_STROKE} vertical={false} strokeDasharray="4 6" />
                    <XAxis
                        dataKey="label"
                        tick={ATHLETE_CHART_AXIS.tick}
                        axisLine={false}
                        tickLine={false}
                        interval={0}
                        ticks={evenAxisLabels(data.map((row) => row.label), axisLabelCount(width))}
                        padding={{ left: 24, right: 16 }}
                        tickMargin={8}
                    />
                    <YAxis
                        tick={ATHLETE_CHART_AXIS.tick}
                        axisLine={false}
                        tickLine={false}
                        width={36}
                        domain={domain}
                        allowDecimals={false}
                        ticks={unit === "percent" ? [0, 50, 100] : undefined}
                    />
                    <Tooltip
                        cursor={{ stroke: "hsl(var(--border))", strokeWidth: 1 }}
                        content={({ active, payload }) => {
                            const row = payload?.[0]?.payload as { tip?: string; value?: number | null } | undefined;
                            return (
                                <AthleteProgressChartTooltip
                                    active={active}
                                    label={row?.tip ?? ""}
                                    value={formatUnit(row?.value, unit)}
                                    valueLabel={UNIT_CAPTION[unit]}
                                />
                            );
                        }}
                    />
                    {filled ? (
                        <Area
                            type="linear"
                            dataKey="value"
                            stroke="none"
                            fill={`url(#${gradientId})`}
                            connectNulls={false}
                            tooltipType="none"
                            isAnimationActive={false}
                        />
                    ) : null}
                    <Line
                        type="linear"
                        dataKey="value"
                        stroke={ORG_EVOLUTION_STROKE}
                        strokeWidth={2.5}
                        dot={valued <= 12 ? { r: 3.5, fill: ORG_EVOLUTION_STROKE, stroke: "hsl(var(--background))", strokeWidth: 2 } : false}
                        activeDot={{ r: 5, fill: ORG_EVOLUTION_STROKE, stroke: "hsl(var(--background))", strokeWidth: 2 }}
                        connectNulls={false}
                        isAnimationActive={false}
                    />
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
}

function axisLabel(point: OrgSeriesPoint): string {
    return windowDayLabel(point.end, false) ?? point.end;
}

function tipLabel(point: OrgSeriesPoint, unit: ChartUnit): string {
    if (unit === "percent") return weekLabel(point);
    return windowDayLabel(point.end, false) ?? point.end;
}

function scaled(value: number, unit: ChartUnit): number {
    return unit === "percent" ? Math.round(value * 100) : value;
}

function countCeiling(max: number): number {
    const padded = Math.max(max * 1.15, max + 1, 4);
    const step = padded <= 8 ? 2 : padded <= 20 ? 5 : 10;
    return Math.ceil(padded / step) * step;
}

function yDomain(values: number[], unit: ChartUnit): [number, number] {
    if (unit === "percent") return [0, 100];
    return [0, countCeiling(values.length > 0 ? Math.max(...values) : 0)];
}

function formatUnit(value: unknown, unit: ChartUnit): string {
    const number = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(number)) return "";
    return unit === "percent" ? `${Math.round(number)} %` : String(Math.round(number));
}
