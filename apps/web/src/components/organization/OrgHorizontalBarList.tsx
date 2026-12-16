/**
 * OrgHorizontalBarList.tsx — Comparación horizontal de conteos del portal empresa.
 * Contexto: carga por entrenador y motivos de baja. La pista es NexiaProgressBar.
 * Mantenimiento: el ancho es la parte del máximo de la lista, no un porcentaje de negocio.
 * @author Frontend Team
 * @since 2026-12-16
 */

import { NexiaProgressBar } from "@/components/ui/progress";
import { ORG_PORTAL_META } from "./organizationPortalPresentation";

export function orgBarSharePercent(value: number, max: number): number {
    if (max <= 0) return 0;
    return (value / max) * 100;
}

export function OrgHorizontalBarList({
    rows,
    empty,
}: {
    rows: { label: string; value: number }[];
    empty: string;
}) {
    if (rows.length === 0) {
        return <p className={ORG_PORTAL_META}>{empty}</p>;
    }
    const max = Math.max(...rows.map((row) => row.value), 1);
    return (
        <div className="flex flex-col gap-3">
            {rows.map((row) => (
                <div
                    key={row.label}
                    className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)_auto] items-center gap-3 text-sm"
                >
                    <span className="truncate text-muted-foreground">{row.label}</span>
                    <NexiaProgressBar
                        value={orgBarSharePercent(row.value, max)}
                        aria-label={`${row.label}: ${row.value}`}
                    />
                    <span className="tabular-nums text-muted-foreground">{row.value}</span>
                </div>
            ))}
        </div>
    );
}
