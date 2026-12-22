/**
 * OrgMultiComplianceChart.tsx — Una línea por centro (empresa).
 */

import type { OrgCompare } from "@nexia/shared";
import { compareComplianceChartEmptyMessage, weekCompliancePercent } from "@nexia/shared";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AthleteProgressChartTooltip } from "@/components/athlete/progress/AthleteProgressChartTooltip";
import {
    ATHLETE_CHART_AXIS,
    ATHLETE_CHART_MARGIN,
    ORG_EVOLUTION_CHART,
    ORG_EVOLUTION_EMPTY,
} from "./orgEvolutionPresentation";
import { evenAxisLabels } from "./orgEvolutionCopy";
import { windowRangeShort } from "./orgWindowCopy";

const PALETTE = [
    "hsl(var(--primary))",
    "hsl(var(--bucket-accessory))",
    "hsl(var(--bucket-core))",
    "hsl(var(--bucket-power))",
];

function weekHasValue(week: OrgCompare["rows"][number]["compliance_weeks"][number]): boolean {
    return weekCompliancePercent(week) != null;
}

export function OrgMultiComplianceChart({ compare }: { compare: OrgCompare }) {
    const rows = compare.rows.filter((row) => row.compliance_weeks.some(weekHasValue));
    if (rows.length === 0) {
        return (
            <p className={ORG_EVOLUTION_EMPTY}>{compareComplianceChartEmptyMessage(compare)}</p>
        );
    }
    const length = rows[0]?.compliance_weeks.length ?? 0;
    const data = Array.from({ length }, (_, index) => {
        const point: Record<string, string | number | null> = {
            label: labelAt(rows[0]?.compliance_weeks[index]),
        };
        rows.forEach((row, rowIndex) => {
            const week = row.compliance_weeks[index];
            const key = `series_${rowIndex}`;
            point[key] = week == null ? null : weekCompliancePercent(week);
        });
        return point;
    });
    return (
        <div className={ORG_EVOLUTION_CHART}>
            <div className="mb-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
                {rows.map((row, index) => (
                    <span key={row.name} className="inline-flex items-center gap-2">
                        <span className="h-0.5 w-3" style={{ background: PALETTE[index % PALETTE.length] }} />
                        {row.name}
                    </span>
                ))}
            </div>
            <ResponsiveContainer width="100%" height={220}>
                <LineChart data={data} margin={ATHLETE_CHART_MARGIN}>
                    <XAxis
                        dataKey="label"
                        tick={ATHLETE_CHART_AXIS.tick}
                        axisLine={false}
                        tickLine={false}
                        interval={0}
                        ticks={evenAxisLabels(data.map((row) => String(row.label)))}
                        padding={{ left: 16, right: 12 }}
                        tickMargin={8}
                    />
                    <YAxis
                        domain={[0, 100]}
                        tick={ATHLETE_CHART_AXIS.tick}
                        axisLine={false}
                        tickLine={false}
                        width={36}
                        ticks={[0, 25, 50, 75, 100]}
                    />
                    <Tooltip
                        content={({ active, payload, label }) => {
                            const entry = payload?.find((row) => row.value != null);
                            return (
                                <AthleteProgressChartTooltip
                                    active={active}
                                    label={String(label ?? "")}
                                    value={entry?.value == null ? "" : `${Math.round(Number(entry.value))} %`}
                                    valueLabel={entry?.name ?? "Cumplimiento"}
                                />
                            );
                        }}
                    />
                    {rows.map((row, index) => (
                        <Line
                            key={row.name}
                            type="monotone"
                            dataKey={`series_${index}`}
                            stroke={PALETTE[index % PALETTE.length]}
                            strokeWidth={2}
                            dot={false}
                            connectNulls={false}
                            name={row.name}
                        />
                    ))}
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

function labelAt(week: OrgCompare["rows"][number]["compliance_weeks"][number] | undefined): string {
    if (week == null) return "";
    return windowRangeShort(week.start, week.end) ?? "";
}