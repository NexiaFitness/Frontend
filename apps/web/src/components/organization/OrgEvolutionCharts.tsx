/**
 * OrgEvolutionCharts.tsx — Clientes, servicio y trabajo de un solo ámbito.
 * Una serie corta no se dibuja: el vacío del gráfico de progreso ocupa su sitio.
 * La tabla que compara centros o entrenadores no entra aquí.
 */

import type { OrgEvolution, OrgSeriesPoint } from "@nexia/shared";
import {
    ORG_PORTAL_BLOCK_TITLE,
    ORG_PORTAL_META,
    ORG_PORTAL_SECTION,
} from "./organizationPortalPresentation";
import { OrgLineChart } from "./OrgLineChart";
import { ORG_EVOLUTION_EMPTY } from "./orgEvolutionPresentation";
import {
    ORG_CLIENTS_MIN_POINTS,
    ORG_EVOLUTION_CLIENTS,
    ORG_EVOLUTION_MONTHS,
    ORG_EVOLUTION_SERVICE,
    ORG_EVOLUTION_SERVICE_NOTE,
    ORG_EVOLUTION_WEEKS,
    ORG_EVOLUTION_WORK,
    ORG_EVOLUTION_WORK_NOTE,
    ORG_MONTHS_MIN_POINTS,
    ORG_WEEKS_MIN_POINTS,
    clientsNote,
    seriesCanDraw,
    seriesEmptyCopy,
} from "./orgEvolutionCopy";

type ChartUnit = "count" | "percent" | "score" | "ratio";

export function OrgEvolutionCharts({ row }: { row: OrgEvolution }) {
    const weeks = seriesCanDraw(row.service_weeks, ORG_WEEKS_MIN_POINTS);
    const months = seriesCanDraw(row.service_months, ORG_MONTHS_MIN_POINTS);
    return (
        <div className="flex flex-col gap-4">
            <ChartSection
                title={ORG_EVOLUTION_CLIENTS}
                note={clientsNote(row, seriesCanDraw(row.clients, ORG_CLIENTS_MIN_POINTS))}
                points={row.clients}
                unit="count"
                minimum={ORG_CLIENTS_MIN_POINTS}
                showNote="always"
                filled={false}
            />
            <section className={ORG_PORTAL_SECTION} aria-label={ORG_EVOLUTION_SERVICE}>
                <h2 className={ORG_PORTAL_BLOCK_TITLE}>{ORG_EVOLUTION_SERVICE}</h2>
                {weeks ? <ChartBlock title={ORG_EVOLUTION_WEEKS} points={row.service_weeks} unit="percent" /> : null}
                {months ? (
                    <ChartBlock title={ORG_EVOLUTION_MONTHS} points={row.service_months} unit="score" filled={false} />
                ) : null}
                {weeks || months ? (
                    <p className={ORG_PORTAL_META}>{ORG_EVOLUTION_SERVICE_NOTE}</p>
                ) : (
                    <EmptySeries points={row.service_weeks.concat(row.service_months)} minimum={ORG_WEEKS_MIN_POINTS} />
                )}
            </section>
            <ChartSection
                title={ORG_EVOLUTION_WORK}
                note={ORG_EVOLUTION_WORK_NOTE}
                points={row.work_weeks}
                unit="ratio"
                minimum={ORG_WEEKS_MIN_POINTS}
            />
        </div>
    );
}

function ChartSection({
    title,
    note,
    points,
    unit,
    minimum,
    showNote = "whenDrawn",
    filled = true,
}: {
    title: string;
    note: string | null;
    points: OrgSeriesPoint[];
    unit: ChartUnit;
    minimum: number;
    showNote?: "always" | "whenDrawn";
    filled?: boolean;
}) {
    const drawn = seriesCanDraw(points, minimum);
    return (
        <section className={ORG_PORTAL_SECTION} aria-label={title}>
            <h2 className={ORG_PORTAL_BLOCK_TITLE}>{title}</h2>
            {drawn ? <OrgLineChart points={points} unit={unit} filled={filled} /> : <EmptySeries points={points} minimum={minimum} />}
            {note != null && (drawn || showNote === "always") ? <p className={ORG_PORTAL_META}>{note}</p> : null}
        </section>
    );
}

function ChartBlock({
    title,
    points,
    unit,
    filled = true,
}: {
    title: string;
    points: OrgSeriesPoint[];
    unit: ChartUnit;
    filled?: boolean;
}) {
    return (
        <div className="flex flex-col gap-2">
            <h3 className={ORG_PORTAL_META}>{title}</h3>
            <OrgLineChart points={points} unit={unit} filled={filled} />
        </div>
    );
}

function EmptySeries({ points, minimum }: { points: OrgSeriesPoint[]; minimum: number }) {
    return <p className={ORG_EVOLUTION_EMPTY}>{seriesEmptyCopy(points, minimum)}</p>;
}
