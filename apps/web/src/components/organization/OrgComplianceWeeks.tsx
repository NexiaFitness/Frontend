/**
 * OrgComplianceWeeks.tsx — Un gráfico pequeño de cumplimiento por centro.
 * Contexto: con todas las líneas juntas se tapaban. Aquí cada centro tiene el suyo, con la
 * misma escala de 0 a 100, y se comparan de un vistazo también en móvil.
 * Si a todos les falta por lo mismo, se dice una vez.
 * Notas de mantenimiento: los números van en texto para lector de pantalla. No aplica el filtro.
 * @author Frontend Team
 * @since 2026-12-22
 */

import {
    complianceLineGap,
    complianceWeeksToDraw,
    weekCompliancePercent,
    weekComplianceRatio,
    type OrgCompare,
    type OrgCompareRow,
    type OrgSeriesPoint,
} from "@nexia/shared";
import { OrgLineChart } from "./OrgLineChart";
import { compareRowName } from "./orgCompareCopy";
import { ORG_EVOLUTION_WEEKS, weekLabel } from "./orgEvolutionCopy";
import { ORG_EVOLUTION_SMALL_GRID, ORG_EVOLUTION_SMALL_HEIGHT } from "./orgEvolutionPresentation";
import { ORG_PORTAL_BLOCK_TITLE, ORG_PORTAL_META, ORG_PORTAL_SECTION } from "./organizationPortalPresentation";

export function OrgComplianceWeeks({ table, scopeNote }: { table: OrgCompare; scopeNote?: string }) {
    if (table.rows.length === 0) return null;
    const gaps = new Set(table.rows.map(complianceLineGap));
    const [sameGap] = gaps.size === 1 ? gaps : [null];
    return (
        <section className={ORG_PORTAL_SECTION} aria-label={ORG_EVOLUTION_WEEKS}>
            <h2 className={ORG_PORTAL_BLOCK_TITLE}>{ORG_EVOLUTION_WEEKS}</h2>
            {scopeNote != null ? <p className={ORG_PORTAL_META}>{scopeNote}</p> : null}
            {sameGap != null ? (
                <p className={ORG_PORTAL_META}>{sameGap}</p>
            ) : (
                <ul className={ORG_EVOLUTION_SMALL_GRID}>
                    {table.rows.map((row) => (
                        <li key={row.id ?? row.name} className="flex min-w-0 flex-col gap-2">
                            <h3 className="text-sm font-medium text-foreground">{compareRowName(row)}</h3>
                            <CenterWeeks row={row} />
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

function CenterWeeks({ row }: { row: OrgCompareRow }) {
    const gap = complianceLineGap(row);
    if (gap != null) return <p className={ORG_PORTAL_META}>{gap}</p>;
    const weeks = complianceWeeksToDraw(row);
    return (
        <>
            <OrgLineChart
                points={weeks.map(weekPoint)}
                unit="percent"
                label={`${ORG_EVOLUTION_WEEKS} de ${compareRowName(row)}`}
                height={ORG_EVOLUTION_SMALL_HEIGHT}
            />
            <ul className="sr-only">
                {weeks.map((week) => {
                    const percent = weekCompliancePercent(week);
                    return (
                        <li key={week.start}>
                            {`${weekLabel(week)}: ${percent == null ? "sin datos" : `${percent} %`}`}
                        </li>
                    );
                })}
            </ul>
        </>
    );
}

function weekPoint(week: OrgCompareRow["compliance_weeks"][number]): OrgSeriesPoint {
    return {
        start: week.start,
        end: week.end,
        value: weekComplianceRatio(week),
        completed: week.compliance_completed,
        due: week.compliance_due,
        count: null,
    };
}
