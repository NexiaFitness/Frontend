/**
 * OrgCompareComplianceSparkline.tsx — Cumplimiento semanal en miniatura, 0–100 en todas las filas.
 * Contexto: tabla de entrenadores y comparador. Quien llama pide antes hasComplianceLine.
 * Notas de mantenimiento: una semana sin datos corta la línea; no baja a cero.
 * @author Frontend Team
 * @since 2026-12-16
 */

import type { OrgCompareRow } from "@nexia/shared";
import { complianceWeeksToDraw, weekCompliancePercent } from "@nexia/shared";
import { compareRowName } from "./orgCompareCopy";

const WIDTH = 88;
const HEIGHT = 28;
const STROKE = 2;

interface Point {
    x: number;
    y: number;
}

function segments(row: OrgCompareRow): string[] {
    const weeks = complianceWeeksToDraw(row);
    const last = Math.max(weeks.length - 1, 1);
    const found: string[] = [];
    let open: Point | null = null;
    weeks.forEach((week, index) => {
        const value = weekCompliancePercent(week);
        if (value == null) {
            open = null;
            return;
        }
        const point: Point = {
            x: (index / last) * WIDTH,
            y: HEIGHT - STROKE - (Math.min(value, 100) / 100) * (HEIGHT - STROKE * 2),
        };
        if (open != null) found.push(`M ${open.x} ${open.y} L ${point.x} ${point.y}`);
        open = point;
    });
    return found;
}

export function OrgCompareComplianceSparkline({ row }: { row: OrgCompareRow }) {
    return (
        <svg
            width={WIDTH}
            height={HEIGHT}
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="shrink-0 text-primary"
            role="img"
            aria-label={`Cumplimiento semana a semana de ${compareRowName(row)}`}
        >
            <line x1={0} y1={HEIGHT} x2={WIDTH} y2={HEIGHT} className="stroke-border" strokeWidth={1} />
            {segments(row).map((path) => (
                <path
                    key={path}
                    d={path}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={STROKE}
                    strokeLinecap="round"
                />
            ))}
        </svg>
    );
}
