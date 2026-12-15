/**
 * OrgLineChart.tsx — Una línea. Un valor null la corta.
 * El color es el primario. No marca si el tramo sube o baja.
 */

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { OrgSeriesPoint } from "@nexia/shared";
import { windowDayLabel, windowRangeShort } from "./orgWindowCopy";
import {
    ATHLETE_CHART_AXIS,
    ATHLETE_CHART_GRID_STROKE,
    ATHLETE_CHART_MARGIN,
    ATHLETE_PROGRESS_CHART_HEIGHT,
    ORG_EVOLUTION_CHART,
    ORG_EVOLUTION_STROKE,
} from "./orgEvolutionPresentation";

export function OrgLineChart({
    points,
    unit,
}: {
    points: OrgSeriesPoint[];
    unit: "count" | "percent" | "score" | "ratio";
}) {
    const data = points.map((point) => ({
        label: pointLabel(point),
        value: point.value == null ? null : scaled(point.value, unit),
    }));
    return (
        <div className={ORG_EVOLUTION_CHART} style={{ height: ATHLETE_PROGRESS_CHART_HEIGHT }}>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={ATHLETE_CHART_MARGIN}>
                    <CartesianGrid stroke={ATHLETE_CHART_GRID_STROKE} vertical={false} strokeDasharray="4 6" />
                    <XAxis dataKey="label" tick={ATHLETE_CHART_AXIS.tick} axisLine={false} tickLine={false} minTickGap={24} />
                    <YAxis
                        tick={ATHLETE_CHART_AXIS.tick}
                        axisLine={false}
                        tickLine={false}
                        width={32}
                        domain={unit === "percent" ? [0, 100] : ["auto", "auto"]}
                    />
                    <Tooltip
                        contentStyle={{
                            background: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: 8,
                            fontSize: 12,
                        }}
                        formatter={(value) => [formatUnit(value, unit), ""]}
                    />
                    <Line
                        type="monotone"
                        dataKey="value"
                        stroke={ORG_EVOLUTION_STROKE}
                        strokeWidth={2}
                        dot={false}
                        connectNulls={false}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

function pointLabel(point: OrgSeriesPoint): string {
    if (point.start === point.end) return windowDayLabel(point.start, false) ?? point.start;
    return windowRangeShort(point.start, point.end) ?? point.start;
}

function scaled(value: number, unit: "count" | "percent" | "score" | "ratio"): number {
    return unit === "percent" ? Math.round(value * 100) : value;
}

function formatUnit(value: unknown, unit: "count" | "percent" | "score" | "ratio"): string {
    const number = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(number)) return "";
    if (unit === "percent") return `${Math.round(number)} %`;
    if (unit === "score" || unit === "ratio") {
        return number.toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    }
    return String(Math.round(number));
}
