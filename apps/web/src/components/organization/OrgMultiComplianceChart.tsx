/**
 * OrgMultiComplianceChart.tsx — Una línea por centro (empresa).
 */

import type { OrgCompare } from "@nexia/shared";
import { weekCompliancePercent } from "@nexia/shared";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ORG_EVOLUTION_CHART, ORG_EVOLUTION_EMPTY } from "./orgEvolutionPresentation";
import { ORG_EVOLUTION_GAP } from "./orgEvolutionCopy";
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
        return <p className={ORG_EVOLUTION_EMPTY}>{ORG_EVOLUTION_GAP}</p>;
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
                <LineChart data={data}>
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={32} />
                    <Tooltip />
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