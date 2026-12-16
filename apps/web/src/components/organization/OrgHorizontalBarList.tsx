/**
 * OrgHorizontalBarList.tsx — Barras horizontales para motivos de baja y carga.
 */

import { ORG_PORTAL_META } from "./organizationPortalPresentation";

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
                <div key={row.label} className="grid grid-cols-[minmax(0,7rem)_1fr_auto] items-center gap-3 text-sm">
                    <span className="text-muted-foreground">{row.label}</span>
                    <div className="h-2 rounded-full bg-border/60">
                        <BarFill percent={(row.value / max) * 100} />
                    </div>
                    <span className="tabular-nums text-muted-foreground">{row.value}</span>
                </div>
            ))}
        </div>
    );
}

function BarFill({ percent }: { percent: number }) {
    return (
        <span
            className="block h-2 rounded-full bg-primary"
            style={{ width: `${Math.max(4, percent)}%` }}
        />
    );
}