/**
 * OrgEvolutionCharts.tsx — Clientes, servicio y trabajo de un solo ámbito.
 * La tabla que compara centros o entrenadores no entra en este corte.
 */

import type { OrgEvolution, OrgSeriesPoint } from "@nexia/shared";
import {
    ORG_PORTAL_BLOCK_TITLE,
    ORG_PORTAL_META,
    ORG_PORTAL_SECTION,
} from "./organizationPortalPresentation";
import { OrgLineChart } from "./OrgLineChart";
import {
    ORG_EVOLUTION_CLIENTS,
    ORG_EVOLUTION_GAP,
    ORG_EVOLUTION_MONTHS,
    ORG_EVOLUTION_SERVICE,
    ORG_EVOLUTION_SERVICE_NOTE,
    ORG_EVOLUTION_WEEKS,
    ORG_EVOLUTION_WORK,
    ORG_EVOLUTION_WORK_NOTE,
    clientsNote,
    seriesHasValue,
} from "./orgEvolutionCopy";

export function OrgEvolutionCharts({ row }: { row: OrgEvolution }) {
    return (
        <div className="flex flex-col gap-4">
            <ChartSection title={ORG_EVOLUTION_CLIENTS} note={clientsNote(row)} points={row.clients} unit="count" />
            <section className={ORG_PORTAL_SECTION} aria-label={ORG_EVOLUTION_SERVICE}>
                <h2 className={ORG_PORTAL_BLOCK_TITLE}>{ORG_EVOLUTION_SERVICE}</h2>
                <ChartBlock title={ORG_EVOLUTION_WEEKS} points={row.service_weeks} unit="percent" />
                <ChartBlock title={ORG_EVOLUTION_MONTHS} points={row.service_months} unit="score" />
                <p className={ORG_PORTAL_META}>{ORG_EVOLUTION_SERVICE_NOTE}</p>
            </section>
            <ChartSection title={ORG_EVOLUTION_WORK} note={ORG_EVOLUTION_WORK_NOTE} points={row.work_weeks} unit="ratio" />
        </div>
    );
}

function ChartSection({
    title,
    note,
    points,
    unit,
}: {
    title: string;
    note: string | null;
    points: OrgSeriesPoint[];
    unit: "count" | "percent" | "score" | "ratio";
}) {
    return (
        <section className={ORG_PORTAL_SECTION} aria-label={title}>
            <h2 className={ORG_PORTAL_BLOCK_TITLE}>{title}</h2>
            <ChartBlock title={title} points={points} unit={unit} hideTitle />
            {note != null ? <p className={ORG_PORTAL_META}>{note}</p> : null}
        </section>
    );
}

function ChartBlock({
    title,
    points,
    unit,
    hideTitle = false,
}: {
    title: string;
    points: OrgSeriesPoint[];
    unit: "count" | "percent" | "score" | "ratio";
    hideTitle?: boolean;
}) {
    return (
        <div className="flex flex-col gap-2">
            {hideTitle ? null : <h3 className={ORG_PORTAL_META}>{title}</h3>}
            {seriesHasValue(points) ? <OrgLineChart points={points} unit={unit} /> : <p className={ORG_PORTAL_META}>{ORG_EVOLUTION_GAP}</p>}
        </div>
    );
}
