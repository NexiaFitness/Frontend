/**
 * OrgMultiComplianceChart.tsx — Una línea por centro (empresa).
 */

import type { OrgCompare } from "@nexia/shared";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ORG_EVOLUTION_EMPTY } from "./orgEvolutionPresentation";
import { ORG_EVOLUTION_CHART } from "./orgEvolutionPresentation";
import { ORG_PORTAL_META } from "./organizationPortalPresentation";
import { windowRangeShort } from "./orgWindowCopy";

const PALETTE = ["#00D5FF", "#8B7CFF", "#3DF2A6", "#FFB020"];

export function OrgMultiComplianceChart({ compare }: { compare: OrgCompare }) {
    const rows = compare.rows.filter((row) => row.compliance_weeks.length > 0);
    if (rows.length === 0) {
        return <p className={ORG_PORTAL_META}>{ORG_EVOLUTION_EMPTY}</p>;
    }
    const length = rows[0]?.compliance_weeks.length ?? 0;
    const data = Array.from({ length }, (_, index) => {
        const point: Record<string, string | number | null> = {
            label: labelAt(rows[0]?.compliance_weeks[index]),
        };
        rows.forEach((row, rowIndex) => {
            const week = row.compliance_weeks[index];
            const key = `series_${rowIndex}`;
            if (week == null || week.compliance_status !== "value" || week.compliance_due === 0) {
                point[key] = null;
            } else {
                point[key] = Math.round((100 * (week.compliance_completed ?? 0)) / (week.compliance_due ?? 1));
            }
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