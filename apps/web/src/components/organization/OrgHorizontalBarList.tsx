/**
 * OrgHorizontalBarList.tsx — Comparación corta de un conjunto cerrado (motivos de baja).
 * Contexto: la pista mide la parte del máximo de la lista y no crece con la tarjeta.
 * No sirve para cartera por entrenador: un conteo no es un porcentaje.
 * @author Frontend Team
 * @since 2026-12-16
 */

import { NexiaProgressBar } from "@/components/ui/progress";
import { orgBarSharePercent } from "./orgHorizontalBarShare";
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
                <div
                    key={row.label}
                    className="grid grid-cols-[minmax(0,1fr)_7rem_auto] items-center gap-3 text-sm"
                >
                    <span className="truncate text-foreground">{row.label}</span>
                    <NexiaProgressBar
                        className="h-1.5"
                        value={orgBarSharePercent(row.value, max)}
                        aria-hidden
                    />
                    <span className="font-medium tabular-nums text-foreground">{row.value}</span>
                </div>
            ))}
        </div>
    );
}
