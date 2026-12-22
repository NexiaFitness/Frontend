/**
 * OrgCompareComplianceSparkline.tsx — Misma escala 0–100 para todas las filas (spec 18).
 */

import type { OrgCompareRow } from "@nexia/shared";
import { ORG_COMPARE_COMPLIANCE_SPARKLINE_GAP, weekCompliancePercent } from "@nexia/shared";

const WIDTH = 88;
const HEIGHT = 28;

export function OrgCompareComplianceSparkline({ row }: { row: OrgCompareRow }) {
    const values = row.compliance_weeks.map((week) => weekCompliancePercent(week));
    if (!values.some((value) => value != null)) {
        return (
            <span className="text-muted-foreground" title={ORG_COMPARE_COMPLIANCE_SPARKLINE_GAP}>
                —
            </span>
        );
    }
    const coords = values.map((value, index) => {
        const x = values.length === 1 ? WIDTH / 2 : (index / (values.length - 1)) * WIDTH;
        const y = value == null ? null : HEIGHT - (value / 100) * HEIGHT;
        return { x, y };
    });
    const segments: string[] = [];
    let open: { x: number; y: number } | null = null;
    coords.forEach((point) => {
        if (point.y == null) {
            open = null;
            return;
        }
        if (open == null) {
            open = { x: point.x, y: point.y };
            return;
        }
        segments.push(`M ${open.x} ${open.y} L ${point.x} ${point.y}`);
        open = { x: point.x, y: point.y };
    });
    return (
        <svg
            width={WIDTH}
            height={HEIGHT}
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="shrink-0 text-primary"
            role="img"
            aria-label={`Cumplimiento por semana de ${row.name}`}
        >
            <line
                x1={0}
                y1={HEIGHT}
                x2={WIDTH}
                y2={HEIGHT}
                className="stroke-border"
                strokeWidth={1}
            />
            {segments.map((path, index) => (
                <path
                    key={index}
                    d={path}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                />
            ))}
        </svg>
    );
}